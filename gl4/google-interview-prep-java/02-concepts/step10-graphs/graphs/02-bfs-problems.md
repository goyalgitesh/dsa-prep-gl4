# Graphs - BFS Problems

## Problem 1: Number of Islands (LC 200)

**Problem**: Count connected components of '1's in a grid.

```java
class Solution {
    public int numIslands(char[][] grid) {
        int m = grid.length, n = grid[0].length, count = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (grid[i][j] == '1') { bfs(grid, i, j); count++; }
        return count;
    }
    
    void bfs(char[][] grid, int r, int c) {
        int m = grid.length, n = grid[0].length;
        ArrayDeque<int[]> q = new ArrayDeque<>();
        q.add(new int[]{r, c}); grid[r][c] = '0';
        int[] dirs = {0,1,0,-1,0};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int x = cur[0], y = cur[1];
            for (int d = 0; d < 4; d++) {
                int nx = x+dirs[d], ny = y+dirs[d+1];
                if (nx>=0 && nx<m && ny>=0 && ny<n && grid[nx][ny]=='1') {
                    grid[nx][ny] = '0'; q.add(new int[]{nx, ny});
                }
            }
        }
    }
}
```

---

## Problem 2: Rotting Oranges (LC 994)

**Problem**: Fresh oranges rot from adjacent rotten ones each minute. Return time until all rotten or -1.

**Pattern**: Multi-source BFS (start from all rotten oranges simultaneously).

```java
class Solution {
    public int orangesRotting(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        ArrayDeque<int[]> q = new ArrayDeque<>();
        int fresh = 0;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 2) q.add(new int[]{i, j});
                else if (grid[i][j] == 1) fresh++;
            }
        
        int time = 0;
        int[] dirs = {0,1,0,-1,0};
        while (!q.isEmpty() && fresh > 0) {
            time++;
            int sz = q.size();
            while (sz-- > 0) {
                int[] cur = q.poll();
                int r = cur[0], c = cur[1];
                for (int d = 0; d < 4; d++) {
                    int nr = r+dirs[d], nc = c+dirs[d+1];
                    if (nr>=0 && nr<m && nc>=0 && nc<n && grid[nr][nc]==1) {
                        grid[nr][nc] = 2; fresh--; q.add(new int[]{nr, nc});
                    }
                }
            }
        }
        return fresh == 0 ? time : -1;
    }
}
```

---

## Problem 3: Word Ladder (LC 127)

**Problem**: Transform beginWord to endWord, changing one letter at a time, each word must be in wordList.

**Pattern**: BFS where each word is a node, edges connect words differing by one letter.

```java
class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> dict = new HashSet<>(wordList);
        if (!dict.contains(endWord)) return 0;
        
        ArrayDeque<String> q = new ArrayDeque<>();
        q.add(beginWord);
        int steps = 1;
        
        while (!q.isEmpty()) {
            int sz = q.size();
            while (sz-- > 0) {
                String word = q.poll();
                if (word.equals(endWord)) return steps;
                char[] chars = word.toCharArray();   // Java strings are immutable
                for (int i = 0; i < chars.length; i++) {
                    char orig = chars[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        chars[i] = c;
                        String next = new String(chars);
                        if (dict.contains(next)) {
                            q.add(next);
                            dict.remove(next);
                        }
                    }
                    chars[i] = orig;
                }
            }
            steps++;
        }
        return 0;
    }
}
```

---

## Problem 4: Shortest Path in Binary Matrix (LC 1091)

**Problem**: Shortest 8-directional path from top-left to bottom-right in binary grid.

```java
class Solution {
    public int shortestPathBinaryMatrix(int[][] grid) {
        int n = grid.length;
        if (grid[0][0] != 0 || grid[n-1][n-1] != 0) return -1;
        
        ArrayDeque<int[]> q = new ArrayDeque<>();
        q.add(new int[]{0, 0}); grid[0][0] = 1;
        int dist = 1;
        
        while (!q.isEmpty()) {
            int sz = q.size();
            while (sz-- > 0) {
                int[] cur = q.poll();
                int r = cur[0], c = cur[1];
                if (r == n-1 && c == n-1) return dist;
                for (int dr = -1; dr <= 1; dr++)
                    for (int dc = -1; dc <= 1; dc++) {
                        int nr = r+dr, nc = c+dc;
                        if (nr>=0 && nr<n && nc>=0 && nc<n && grid[nr][nc]==0) {
                            grid[nr][nc] = 1; q.add(new int[]{nr, nc});
                        }
                    }
            }
            dist++;
        }
        return -1;
    }
}
```

---

## Problem 5: Open the Lock (LC 752)

**Problem**: Find minimum turns to reach target from "0000", avoiding deadends.

```java
class Solution {
    public int openLock(String[] deadends, String target) {
        Set<String> dead = new HashSet<>(Arrays.asList(deadends));
        if (dead.contains("0000")) return -1;
        
        ArrayDeque<String> q = new ArrayDeque<>();
        q.add("0000");
        Set<String> visited = new HashSet<>();
        visited.add("0000");
        int steps = 0;
        
        while (!q.isEmpty()) {
            int sz = q.size();
            while (sz-- > 0) {
                String curr = q.poll();
                if (curr.equals(target)) return steps;
                for (int i = 0; i < 4; i++) {
                    for (int d : new int[]{-1, 1}) {
                        char[] next = curr.toCharArray();
                        next[i] = (char) ((next[i] - '0' + d + 10) % 10 + '0');
                        String nextStr = new String(next);
                        if (!visited.contains(nextStr) && !dead.contains(nextStr)) {
                            visited.add(nextStr); q.add(nextStr);
                        }
                    }
                }
            }
            steps++;
        }
        return -1;
    }
}
```

---

## Problem 6: 01 Matrix (LC 542)

**Problem**: For each cell, find distance to nearest 0.

**Pattern**: Multi-source BFS from all 0-cells.

```java
class Solution {
    public int[][] updateMatrix(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        int[][] dist = new int[m][n];
        for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
        ArrayDeque<int[]> q = new ArrayDeque<>();
        
        for (int i = 0; i < m; i++)
            for (int j = 0; j < n; j++)
                if (mat[i][j] == 0) { dist[i][j] = 0; q.add(new int[]{i, j}); }
        
        int[] dirs = {0,1,0,-1,0};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            for (int d = 0; d < 4; d++) {
                int nr = r+dirs[d], nc = c+dirs[d+1];
                if (nr>=0 && nr<m && nc>=0 && nc<n && dist[nr][nc] > dist[r][c]+1) {
                    dist[nr][nc] = dist[r][c]+1; q.add(new int[]{nr, nc});
                }
            }
        }
        return dist;
    }
}
```

---

## Problem 7: Shortest Bridge (LC 934)

**Problem**: Find shortest distance between two islands (flip minimum 0s to 1s).

**Pattern**: DFS to find one island, then BFS to expand until reaching the other.

```java
class Solution {
    public int shortestBridge(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        ArrayDeque<int[]> q = new ArrayDeque<>();
        boolean found = false;
        
        // DFS to mark first island and collect its border
        for (int i = 0; i < m && !found; i++)
            for (int j = 0; j < n && !found; j++)
                if (grid[i][j] == 1) { dfs(grid, i, j, q); found = true; }
        
        // BFS to expand until reaching second island
        int[] dirs = {0,1,0,-1,0};
        int steps = 0;
        while (!q.isEmpty()) {
            int sz = q.size();
            while (sz-- > 0) {
                int[] cur = q.poll();
                int r = cur[0], c = cur[1];
                for (int d = 0; d < 4; d++) {
                    int nr = r+dirs[d], nc = c+dirs[d+1];
                    if (nr<0 || nr>=m || nc<0 || nc>=n || grid[nr][nc]==2) continue;
                    if (grid[nr][nc] == 1) return steps;
                    grid[nr][nc] = 2; q.add(new int[]{nr, nc});
                }
            }
            steps++;
        }
        return -1;
    }
    
    void dfs(int[][] grid, int r, int c, ArrayDeque<int[]> q) {
        if (r<0||r>=grid.length||c<0||c>=grid[0].length||grid[r][c]!=1) return;
        grid[r][c] = 2; q.add(new int[]{r, c});
        int[] dirs = {0,1,0,-1,0};
        for (int d = 0; d < 4; d++) dfs(grid, r+dirs[d], c+dirs[d+1], q);
    }
}
```

---

## Problem 8: Bus Routes (LC 815)

**Problem**: Minimum buses to get from source to target stop.

**Pattern**: BFS on bus routes (not stops) — each bus is a node.

```java
class Solution {
    public int numBusesToDestination(int[][] routes, int source, int target) {
        if (source == target) return 0;
        Map<Integer, List<Integer>> stopToBus = new HashMap<>();
        for (int i = 0; i < routes.length; i++)
            for (int stop : routes[i])
                stopToBus.computeIfAbsent(stop, k -> new ArrayList<>()).add(i);
        
        ArrayDeque<Integer> q = new ArrayDeque<>();
        boolean[] visitedBus = new boolean[routes.length];
        Set<Integer> visitedStop = new HashSet<>();
        
        for (int bus : stopToBus.getOrDefault(source, List.of())) {
            q.add(bus); visitedBus[bus] = true;
        }
        
        int steps = 1;
        while (!q.isEmpty()) {
            int sz = q.size();
            while (sz-- > 0) {
                int bus = q.poll();
                for (int stop : routes[bus]) {
                    if (stop == target) return steps;
                    if (visitedStop.contains(stop)) continue;
                    visitedStop.add(stop);
                    for (int nextBus : stopToBus.get(stop)) {
                        if (!visitedBus[nextBus]) {
                            visitedBus[nextBus] = true; q.add(nextBus);
                        }
                    }
                }
            }
            steps++;
        }
        return -1;
    }
}
```
