# Toolkit 01 — Traversal (BFS / DFS / Grid / Implicit Graphs)

> Covers: plain BFS, grid BFS, multi-source BFS, BFS by layers (simulation), DFS flood fill,
> border-complement trick, implicit-state BFS, bidirectional BFS, 0-1 BFS, and grid DFS with
> memoization. These templates solve ~60% of your list.

**Golden rules for every template here:**
1. Mark visited **when pushing** to the queue, never when popping.
2. For grids: bounds-check BEFORE reading `grid[nr][nc]`.
3. Disconnected inputs: wrap the traversal in a loop over all start nodes.

---

## 1. Canonical BFS (adjacency list) — shortest path in unweighted graph

```java
import java.util.*;

// Returns dist[] where dist[v] = fewest edges from `start` to v, or -1 if unreachable.
// Works because BFS explores nodes in non-decreasing distance order:
// every node at distance d is dequeued before any node at distance d+1.
static int[] bfs(int n, List<List<Integer>> adj, int start) {
    int[] dist = new int[n];
    Arrays.fill(dist, -1);            // -1 doubles as "not visited"
    Deque<Integer> q = new ArrayDeque<>();

    dist[start] = 0;                  // CRITICAL: mark the start BEFORE the loop
    q.offer(start);

    while (!q.isEmpty()) {
        int u = q.poll();
        for (int v : adj.get(u)) {
            if (dist[v] == -1) {      // not seen yet
                dist[v] = dist[u] + 1;// mark AT PUSH TIME — guarantees each node
                q.offer(v);           // enters the queue at most once
            }
        }
    }
    return dist;
}
// Solves: 1971 Path Exists, 133 Clone Graph (traversal part), 841 Keys and Rooms,
//         CSES Message Route (store parent[] to reconstruct the path).
```

**Path reconstruction add-on** (CSES Message Route):

```java
// Keep parent[v] = node we came from. After BFS, walk back from target to start.
static List<Integer> reconstruct(int target, int[] parent) {
    List<Integer> path = new ArrayList<>();
    for (int v = target; v != -1; v = parent[v]) path.add(v);
    Collections.reverse(path);           // we built it backwards
    return path;                          // parent[start] must be -1
}
```

---

## 2. Grid BFS — the single most reused template in your list

```java
// Shortest path from (sr,sc) in a grid where every step costs 1.
// V = m*n cells, E <= 4*m*n edges  =>  O(m*n) time, O(m*n) space.
static int gridBFS(int[][] grid, int sr, int sc, int tr, int tc) {
    int m = grid.length, n = grid[0].length;

    // Direction arrays: 4-directional. For 8-directional (LC 1091) add diagonals.
    final int[] dr = {-1, 1, 0, 0};
    final int[] dc = {0, 0, -1, 1};

    // Edge case FIRST: is the start itself blocked / already the target?
    if (grid[sr][sc] == 1) return -1;             // blocked start (LC 1091 trap)
    if (sr == tr && sc == tc) return 0;           // start == target (common miss)

    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, -1);
    Deque<int[]> q = new ArrayDeque<>();
    dist[sr][sc] = 0;
    q.offer(new int[]{sr, sc});

    while (!q.isEmpty()) {
        int[] cur = q.poll();
        int r = cur[0], c = cur[1];
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            // ORDER MATTERS: bounds check first, then blocked check, then visited check.
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;  // off-grid
            if (grid[nr][nc] == 1) continue;                       // wall/blocked
            if (dist[nr][nc] != -1) continue;                      // already visited
            dist[nr][nc] = dist[r][c] + 1;
            if (nr == tr && nc == tc) return dist[nr][nc];         // early exit OK in BFS
            q.offer(new int[]{nr, nc});
        }
    }
    return -1;   // target unreachable
}
// Solves: 1091 Shortest Path in Binary Matrix (8-dir), 1926 Nearest Exit,
//         909 Snakes and Ladders (board -> 1D), CSES Labyrinth (+ parent for path).
```

**Micro-tricks:**
- Encode a cell as one int: `id = r * n + c` (useful for DSU / hash sets).
- Instead of a `dist` matrix you can overwrite the grid itself (saves memory, destroys input).
- Knight moves (1197, 2596): same template, 8 knight offsets instead of 4.

---

## 3. Multi-source BFS — "distance to NEAREST source" in one pass

The idea: put **all sources in the queue at distance 0** before starting. The BFS wave then
expands from all of them simultaneously; the first wave to reach a cell is provably the
nearest source.

```java
// LC 542 (01 Matrix), 286 (Walls and Gates), 994 (Rotting Oranges),
// 1162 (As Far From Land As Possible), 317 (Shortest Distance from Buildings).
static int[][] multiSourceBFS(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, -1);
    Deque<int[]> q = new ArrayDeque<>();

    // Seed: EVERY source starts at distance 0.
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (grid[r][c] == 0) {          // "0" = source here; adapt per problem
                dist[r][c] = 0;
                q.offer(new int[]{r, c});
            }

    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!q.isEmpty()) {
        int[] cur = q.poll();
        int r = cur[0], c = cur[1];
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            q.offer(new int[]{nr, nc});
        }
    }
    return dist;
}
```

**Layer-counting variant** (when the answer is "how many MINUTES/rounds", LC 994, 2385):

```java
// Process the queue LEVEL BY LEVEL; each level = one unit of time.
int minutes = 0;
while (!q.isEmpty()) {
    int sz = q.size();                 // freeze current layer size
    boolean spread = false;
    for (int i = 0; i < sz; i++) {     // consume exactly one layer
        int[] cur = q.poll();
        int r = cur[0], c = cur[1];
        // ... push fresh neighbors, set spread = true when something new infected
    }
    if (spread) minutes++;             // count a minute only if something happened
}
// LC 994 trap: after BFS, scan for any still-fresh orange -> return -1.
```

**Race variant** (LC 2258 Escape the Spreading Fire, 1970): first BFS the hazard
(fire/water) to get `hazardTime[r][c]`, then BFS/binary-search the person, only stepping on
cells where `personTime < hazardTime` (mind the strict vs non-strict comparison at the
destination — LC 2258 allows arriving at the same time ONLY at the safehouse).

---

## 4. DFS flood fill — components, areas, labeling

```java
// Count islands / measure area. Recursion is fine up to ~1e4-1e5 cells;
// for bigger grids or skewed shapes use the iterative stack version below
// (Java's default thread stack overflows around ~1e4 frames; run in a Thread with a bigger stack if needed).
static int m, n;
static int dfsArea(int[][] grid, int r, int c) {
    // Combined guard: out of bounds OR water OR already visited (we sink visited land).
    if (r < 0 || r >= m || c < 0 || c >= n || grid[r][c] != 1) return 0;
    grid[r][c] = 0;   // MARK BEFORE RECURSING — sinking the cell prevents infinite loops
    return 1 + dfsArea(grid, r + 1, c) + dfsArea(grid, r - 1, c)
             + dfsArea(grid, r, c + 1) + dfsArea(grid, r, c - 1);
}

static int numIslands(int[][] grid) {
    m = grid.length; n = grid[0].length;
    int count = 0;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (grid[r][c] == 1) {     // every unvisited land cell starts a NEW island
                count++;
                dfsArea(grid, r, c);
            }
    return count;
}
// Solves: 200 Islands, 695 Max Area, 1254 Closed Islands, 1020 Enclaves,
//         463 Perimeter, 733 Flood Fill, 419 Battleships, 1905 Count Sub Islands,
//         2658 Max Fish, 3619 Islands Divisible by K, CSES Counting Rooms.
```

**Iterative version (stack) — immune to stack overflow:**

```java
static int areaIterative(int[][] grid, int sr, int sc) {
    int m = grid.length, n = grid[0].length, area = 0;
    Deque<int[]> st = new ArrayDeque<>();
    grid[sr][sc] = 0;                  // mark at PUSH, same rule as BFS
    st.push(new int[]{sr, sc});
    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!st.isEmpty()) {
        int[] cur = st.pop();
        int r = cur[0], c = cur[1];
        area++;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] == 1) {
                grid[nr][nc] = 0;      // mark here, not after popping
                st.push(new int[]{nr, nc});
            }
        }
    }
    return area;
}
```

**Island shape canonicalization** (LC 694 Distinct Islands): record the DFS *move string*
(`"D...U"` with a backtrack marker) or cell offsets relative to the island's first cell;
identical strings = identical shapes. For LC 711 (rotations/reflections) generate all 8
transforms of the offset set, normalize each (sort + subtract min), keep the lexicographically
smallest as the canonical form.

---

## 5. The BORDER-COMPLEMENT trick (surrounded / enclosed / escape)

When asked "which cells CANNOT reach the border" — don't check each cell. Instead flood fill
**from the border inward** and take the complement.

```java
// LC 130 Surrounded Regions: capture all 'O' NOT connected to a border 'O'.
static void solve(char[][] board) {
    int m = board.length, n = board[0].length;

    // 1) DFS from every border 'O', re-mark survivors as 'S' (safe).
    for (int r = 0; r < m; r++) { dfs(board, r, 0); dfs(board, r, n - 1); }
    for (int c = 0; c < n; c++) { dfs(board, 0, c); dfs(board, m - 1, c); }

    // 2) Everything still 'O' is captured; 'S' reverts to 'O'.
    for (char[] row : board)
        for (int i = 0; i < row.length; i++)
            row[i] = (row[i] == 'S') ? 'O' : (row[i] == 'O' ? 'X' : row[i]);
}

static void dfs(char[][] board, int r, int c) {
    if (r < 0 || r >= board.length || c < 0 || c >= board[0].length || board[r][c] != 'O') return;
    board[r][c] = 'S';
    dfs(board, r + 1, c); dfs(board, r - 1, c); dfs(board, r, c + 1); dfs(board, r, c - 1);
}
// Same idea: 1254 Closed Islands (drown border-touching land first, then count),
//            1020 Enclaves (flood from border, count leftovers),
//            417 Pacific Atlantic (flood from EACH ocean, intersect the two reach-sets).
```

---

## 6. Implicit-graph BFS — states you generate on the fly

The node is a *state* (string, tuple, bitmask); neighbors are generated by applying moves.
Use a `HashSet<State>` or `HashMap` as the visited set (give State `equals`/`hashCode`, e.g. a record).

```java
// LC 127 Word Ladder: nodes = words, edge = differ by one letter.
// Neighbor generation: try all 26 letters at each position => O(L*26) per word,
// total O(N * L^2 * 26) with string hashing. Far better than comparing all pairs.
static int ladderLength(String beginWord, String endWord, List<String> wordList) {
    Set<String> dict = new HashSet<>(wordList);
    if (!dict.contains(endWord)) return 0;       // target must be in dictionary

    Deque<String> q = new ArrayDeque<>();
    q.offer(beginWord);
    dict.remove(beginWord);                      // removing from dict == marking visited
    int steps = 1;                               // ladder length counts WORDS, not edges

    while (!q.isEmpty()) {
        int sz = q.size();
        for (int i = 0; i < sz; i++) {           // layer processing
            String word = q.poll();
            if (word.equals(endWord)) return steps;
            char[] w = word.toCharArray();       // Java strings are immutable: mutate a char[]
            for (int pos = 0; pos < w.length; pos++) {
                char orig = w[pos];
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    if (ch == orig) continue;
                    w[pos] = ch;
                    String next = new String(w);
                    if (dict.contains(next)) {
                        dict.remove(next);       // mark visited AT PUSH
                        q.offer(next);
                    }
                }
                w[pos] = orig;                   // restore before next position
            }
        }
        steps++;
    }
    return 0;
}
// Same skeleton: 752 Open the Lock (8 neighbors: each wheel +-1, watch deadends;
//                start might BE a deadend), 433 Genetic Mutation, 773 Sliding Puzzle
//                (board serialized as string), 365 Water Jug (states (a,b), 6 moves),
//                854 K-Similar (only fix the FIRST mismatched position -> prune),
//                1345 Jump Game IV (value-teleport edges: CLEAR the value bucket
//                after first use or it's O(n^2)).
```

**The bucket-clearing trick (LC 1345, 815, 2059):** when many nodes share "teleport" edges
through a common key (same value / same bus route), store `key -> list of nodes`. After
expanding a key once, **clear the list**. Every node is still visited once, and you avoid
re-scanning the same bucket from every member.

---

## 7. Bidirectional BFS — when both endpoints are known

Search from both ends; expand the SMALLER frontier each round. Meeting in the middle cuts
`b^d` to `2 * b^(d/2)` — often a 100x speedup on word-ladder-like problems.

```java
// Drop-in replacement for two-endpoint shortest path (LC 127, 433, 752).
static int bidirBFS(String src, String dst, Set<String> dict) {
    if (!dict.contains(dst)) return 0;
    Set<String> qs = new HashSet<>(List.of(src)), qt = new HashSet<>(List.of(dst));
    Set<String> visited = new HashSet<>(List.of(src, dst));
    int steps = 1;

    while (!qs.isEmpty() && !qt.isEmpty()) {
        if (qs.size() > qt.size()) { Set<String> tmp = qs; qs = qt; qt = tmp; }   // ALWAYS expand the smaller side
        Set<String> next = new HashSet<>();
        for (String word : qs) {
            char[] w = word.toCharArray();
            for (int pos = 0; pos < w.length; pos++) {
                char orig = w[pos];
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    w[pos] = ch;
                    String cand = new String(w);
                    if (qt.contains(cand)) return steps + 1;   // frontiers touched!
                    if (dict.contains(cand) && !visited.contains(cand)) {
                        visited.add(cand);
                        next.add(cand);
                    }
                }
                w[pos] = orig;
            }
        }
        qs = next;
        steps++;
    }
    return 0;
}
```

---

## 8. 0-1 BFS — edge weights are only 0 or 1

A deque replaces the priority queue: relax a 0-edge → `addFirst` (same layer);
relax a 1-edge → `offerLast` (next layer). O(V+E), no log factor.

```java
// LC 1368 Min Cost to Make Valid Path (follow arrow = 0, change arrow = 1)
// LC 2290 Minimum Obstacle Removal (empty = 0, obstacle = 1)
// LC 3286 Safe Walk (health variant), CSES-style 0/1 grids.
static int zeroOneBFS(int[][] grid) {   // grid[r][c] = 1 means obstacle costs 1
    int m = grid.length, n = grid[0].length;
    int[][] dist = new int[m][n];
    for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
    Deque<int[]> dq = new ArrayDeque<>();

    dist[0][0] = 0;                    // note: if grid[0][0] itself costs, add it here
    dq.offerFirst(new int[]{0, 0});

    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    while (!dq.isEmpty()) {
        int[] cur = dq.pollFirst();
        int r = cur[0], c = cur[1];
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
            int w = grid[nr][nc];      // cost of ENTERING the neighbor (0 or 1)
            if (dist[r][c] + w < dist[nr][nc]) {   // standard relaxation
                dist[nr][nc] = dist[r][c] + w;
                if (w == 0) dq.offerFirst(new int[]{nr, nc});  // free move: stays in current wave
                else        dq.offerLast(new int[]{nr, nc});   // costly move: next wave
            }
        }
    }
    return dist[m - 1][n - 1];
}
// WHY IT WORKS: the deque always holds distances from at most two consecutive values,
// in sorted order — exactly the invariant Dijkstra's heap maintains, for free.
```

---

## 9. Grid DFS + memoization — "longest path" in a DAG-shaped grid

When moves are strictly monotonic (e.g., only into larger values), the grid is a DAG →
no visited[] needed, memoize instead.

```java
// LC 329 Longest Increasing Path in a Matrix — O(m*n), each cell computed once.
static int m, n;
static int[][] memo;   // memo[r][c] = longest increasing path STARTING at (r,c)

static int dfs(int[][] g, int r, int c) {
    if (memo[r][c] != 0) return memo[r][c];      // 0 means "not computed yet"
    int best = 1;                                 // path of just this cell
    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        // Strict increase guarantees acyclicity -> memoization is safe.
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && g[nr][nc] > g[r][c])
            best = Math.max(best, 1 + dfs(g, nr, nc));
    }
    return memo[r][c] = best;
}
// If moves are NOT monotonic, you cannot memoize like this (cycles!) — that's when
// you need BFS/Dijkstra or DFS with a visited set per path (exponential; only for tiny n,
// e.g. LC 2065 Maximum Path Quality: n<=1000 but time budget bounds the DFS depth).
```

---

## 10. Cycle detection in a GRID (LC 1559)

Undirected-graph rule adapted to grids: during DFS, meeting a **visited cell that is not the
cell you just came from** = cycle.

```java
static boolean containsCycle(char[][] grid) {
    int m = grid.length, n = grid[0].length;
    boolean[][] vis = new boolean[m][n];
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (!vis[r][c] && cycleDfs(grid, vis, r, c, -1, -1, grid[r][c])) return true;
    return false;
}

// (pr, pc) = the parent cell we arrived from; forbid stepping straight back.
static boolean cycleDfs(char[][] grid, boolean[][] vis, int r, int c, int pr, int pc, char ch) {
    int m = grid.length, n = grid[0].length;
    vis[r][c] = true;
    final int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nr >= m || nc < 0 || nc >= n) continue;
        if (grid[nr][nc] != ch) continue;            // must stay on same letter
        if (nr == pr && nc == pc) continue;          // don't go straight back
        if (vis[nr][nc]) return true;                // revisit != parent => cycle
        if (cycleDfs(grid, vis, nr, nc, r, c, ch)) return true;
    }
    return false;
}
```

---

## 11. DFS backtracking on a grid — Word Search family

Traversal ≠ backtracking: Word Search needs a **per-path** visited that you UNDO, because a
cell may appear in a different path.

```java
// LC 79 Word Search. O(m*n * 3^L): 3 branches after the first step (can't go back).
static boolean exist(char[][] board, String word) {
    int m = board.length, n = board[0].length;
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++)
            if (dfs(board, word, r, c, 0)) return true;
    return false;
}

static boolean dfs(char[][] board, String word, int r, int c, int i) {
    if (i == word.length()) return true;                       // matched everything
    if (r < 0 || r >= board.length || c < 0 || c >= board[0].length) return false;
    if (board[r][c] != word.charAt(i)) return false;           // includes '#' visited

    char keep = board[r][c];
    board[r][c] = '#';                    // mark: in the CURRENT path
    boolean found = dfs(board, word, r + 1, c, i + 1) || dfs(board, word, r - 1, c, i + 1) ||
                    dfs(board, word, r, c + 1, i + 1) || dfs(board, word, r, c - 1, i + 1);
    board[r][c] = keep;                   // UNDO — the essence of backtracking
    return found;
}
```

---

## When each template applies — quick recall

| Signal | Template |
|---|---|
| shortest steps, one source | §1 / §2 plain BFS |
| nearest-of-many, spreading process | §3 multi-source BFS |
| answer in "rounds"/"minutes" | §3 layer-counting |
| count/measure regions | §4 flood fill |
| "cannot reach border" | §5 border complement |
| nodes are words/configs/tuples | §6 implicit BFS |
| both start and end known, big branching | §7 bidirectional |
| costs only 0 or 1 | §8 0-1 BFS |
| longest path but moves monotonic | §9 DFS + memo |
| cycle in grid | §10 |
| find a specific PATH with reuse forbidden per-path | §11 backtracking |
