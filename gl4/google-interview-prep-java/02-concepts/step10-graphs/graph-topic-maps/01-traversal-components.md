# Graphs 01 — BFS/DFS Traversal, Flood Fill, Connected Components

Revision deep-dive. Java only. Every code block compiles with `import java.util.*;`
(no C++ headers or `using namespace`).

Assigned problems: 133, 200, 695, 130, 1254, 1020, 547, 323, 1971, 841, 2101, 694, 711,
2658, 3619, 827, 1568, 1267, 2685, 2492.

---

## 1. Mini decision map for this family

Read the question, answer these in order, and the variant falls out.

```
Is the input a grid of cells?
├── YES  -> neighbours are implicit (4-dir or 8-dir). No adjacency list needed.
│   │
│   ├── Do I only need HOW MANY blobs?                      -> count components (LC 200)
│   ├── Do I need a NUMBER per blob (area / sum / min)?     -> aggregate during flood (695, 2658, 3619)
│   ├── Does the question say "surrounded" / "cannot reach
│   │   the boundary" / "enclave"?                          -> border-elimination trick (130, 1020, 1254)
│   ├── Do I need to compare blob SHAPES?
│   │   ├── translation only                                -> path-signature string (694)
│   │   └── rotation + reflection allowed                   -> 8-transform normal form (711)
│   ├── Can I flip ONE cell to grow a blob?                 -> label + size map, then probe zeros (827)
│   ├── Do I need to BREAK the blob apart?                  -> answer is 0/1/2, brute-force 1 removal (1568)
│   └── Is connectivity by ROW/COLUMN instead of adjacency? -> bucket counts, not flood fill (1267)
│
└── NO   -> build List<List<Integer>> adjacency first.
    │
    ├── Edges given as an n x n matrix?                     -> isConnected[i][j] == 1 means edge (547)
    ├── Edges given as a pair list?                         -> add both directions if undirected (323, 2685)
    ├── "can I reach t from s?"                             -> single DFS/BFS, stop early (1971)
    ├── "can I reach ALL nodes from node 0?"                -> one DFS, then count visited (841)
    ├── Nodes are points with a radius / one-way reach?     -> build a DIRECTED edge, then n traversals (2101)
    ├── Need a property of the whole component?
    │   ├── edge count vs node count                        -> complete-component test (2685)
    │   └── minimum edge weight in the component            -> min over edges seen (2492)
    └── Need a deep copy of the structure itself?           -> hashmap old->new during DFS (133)
```

Quick trigger table.

| Phrase in the question | What it means | Variant |
|---|---|---|
| "number of islands / groups / provinces" | count components | plain flood fill |
| "largest / maximum area" | aggregate per component | area accumulator |
| "total value / sum of the region" | aggregate per component | sum accumulator, watch overflow |
| "surrounded by", "closed", "enclave" | boundary blobs are exempt | start traversal from the border |
| "same shape", "distinct islands" | canonical encoding needed | signature string |
| "rotations and reflections count as same" | normalise over 8 transforms | sort-and-shift normal form |
| "change at most one 0 to 1" | pre-label components, then probe | id + size map |
| "minimum days to disconnect" | articulation-ish, tiny answer space | 0/1/2 argument |
| "deep copy" | reconstruct nodes, not just visit | hashmap old->new |
| "all rooms / all nodes reachable" | one traversal from a fixed start | visited count == n |
| "edges get added later / repeated merges" | not traversal at all | leave this file, use DSU |

**The one hard rule of this family.** BFS and DFS visit the same set of nodes. They differ
only in ORDER. So if the question asks *which nodes are in the group*, either works — pick
the one that is shorter to write. If the question asks *how far away* something is, you need
BFS layers, because DFS order tells you nothing about distance.

---

## 2. Core algorithms

Every routine below is the shortest correct version. The invariants after each one are the
things to say out loud in an interview.

### 2.1 Adjacency list from an edge list

```java
// Undirected graph on nodes 0..n-1 built from a list of pairs.
static List<List<Integer>> buildUndirectedGraph(int n, int[][] edges) {
    List<List<Integer>> adjacency = new ArrayList<>();
    for (int i = 0; i < n; i++) adjacency.add(new ArrayList<>());
    for (int[] edge : edges) {
        int from = edge[0];
        int to = edge[1];
        // Undirected means the edge exists in both directions. Forgetting the
        // second add is the single most common bug in this family.
        adjacency.get(from).add(to);
        adjacency.get(to).add(from);
    }
    return adjacency;
}
```

For LC 547 the graph arrives as a matrix instead:

```java
static List<List<Integer>> buildFromMatrix(int[][] isConnected) {
    int n = isConnected.length;
    List<List<Integer>> adjacency = new ArrayList<>();
    for (int i = 0; i < n; i++) adjacency.add(new ArrayList<>());
    for (int row = 0; row < n; ++row) {
        // Start col at row + 1. The matrix is symmetric, so scanning the upper
        // triangle is enough and it avoids adding self-loops.
        for (int col = row + 1; col < n; ++col) {
            if (isConnected[row][col] == 1) {
                adjacency.get(row).add(col);
                adjacency.get(col).add(row);
            }
        }
    }
    return adjacency;
}
```

Cost: O(n^2) to build for the matrix form, which is unavoidable — reading the input is
already O(n^2).

### 2.2 BFS on an adjacency list

```java
// Returns the number of edges on the shortest path from source to every node.
// distance[node] == -1 means the node is unreachable.
static int[] bfsDistances(List<List<Integer>> adjacency, int source) {
    int n = adjacency.size();
    int[] distance = new int[n];
    Arrays.fill(distance, -1);
    Deque<Integer> pending = new ArrayDeque<>();

    distance[source] = 0;
    pending.offer(source);

    while (!pending.isEmpty()) {
        int node = pending.poll();

        for (int neighbour : adjacency.get(node)) {
            if (distance[neighbour] == -1) {      // not seen yet
                distance[neighbour] = distance[node] + 1;
                // Marked at PUSH time, not at POP time. See the invariant below.
                pending.offer(neighbour);
            }
        }
    }
    return distance;
}
```

**Invariants for BFS.**

1. *Mark visited on PUSH, never on POP.* If you only mark when a node comes off the queue,
   the same node can be pushed once per incoming edge before its first pop. On a dense graph
   that is O(E) copies of one node in the queue, which blows both time and memory. Marking on
   push guarantees each node enters the queue exactly once, so the queue never holds more than
   n items.
2. *When a node is popped, its distance is final* — for unit weights only. The queue holds
   nodes in non-decreasing distance order, and each pop can only create children at
   `distance + 1`, so nothing found later can be closer. This breaks the moment edges have
   different weights; that case needs Dijkstra, not BFS.
3. *The queue holds at most two distinct distance values at any time*, `d` and `d + 1`. That
   is what makes the level-by-level form below correct.
4. Time O(V + E). Every node is pushed once and every adjacency entry is read once. Space
   O(V) for the distance array plus the queue.

If you ever need to know WHICH layer you are on, snapshot `pending.size()` into a local
before the inner loop and pop exactly that many nodes. Reading `pending.size()` inside the loop
would see nodes pushed during the loop and merge two layers into one. That form belongs to
BFS-distance problems; nothing in this file needs it.

### 2.3 DFS, recursive

```java
static void dfsRecursive(int node, List<List<Integer>> adjacency, boolean[] visited) {
    visited[node] = true;
    for (int neighbour : adjacency.get(node)) {
        if (!visited[neighbour]) {
            dfsRecursive(neighbour, adjacency, visited);
        }
    }
}
```

**Invariants for DFS.**

1. *When `dfsRecursive(node)` returns, every node reachable from `node` through unvisited
   nodes has been marked.* That is why one call per unvisited start node is enough to cover a
   whole component.
2. *`visited[node] = true` must be the first statement.* Setting it after the loop, or only in
   the caller, lets a cycle re-enter the same node and recurse forever.
3. Recursion depth is O(V) in the worst case. A 10^5-node path graph, or a 250 x 250 grid that
   is entirely land (62500 frames), is deep enough to matter. Interviewers accept recursion,
   but say the word "stack depth" and offer the iterative version if the constraints are large.
4. Time O(V + E), space O(V) for `visited` plus the call stack.

### 2.4 DFS, iterative

```java
static void dfsIterative(int source, List<List<Integer>> adjacency, boolean[] visited) {
    Deque<Integer> pending = new ArrayDeque<>();
    visited[source] = true;
    pending.push(source);

    while (!pending.isEmpty()) {
        int node = pending.pop();

        for (int neighbour : adjacency.get(node)) {
            if (!visited[neighbour]) {
                visited[neighbour] = true;    // mark on push, same reason as BFS
                pending.push(neighbour);
            }
        }
    }
}
```

This is BFS with `queue` swapped for `stack`. That is the honest description: for pure
reachability the two are interchangeable, and the swap is a one-word edit. The visit order is
not identical to recursive DFS (children come off in reverse push order), which does not
matter for reachability but does matter if you are recording a path signature — see 3.4.

### 2.5 Multi-source BFS

Push every source before the loop starts. The rest is unchanged.

```java
// Shortest distance from ANY source to every node, all in one pass.
static int[] multiSourceBfs(List<List<Integer>> adjacency, int[] sources) {
    int n = adjacency.size();
    int[] distance = new int[n];
    Arrays.fill(distance, -1);
    Deque<Integer> pending = new ArrayDeque<>();

    for (int source : sources) {
        distance[source] = 0;      // every source starts at layer 0
        pending.offer(source);
    }

    while (!pending.isEmpty()) {
        int node = pending.poll();
        for (int neighbour : adjacency.get(node)) {
            if (distance[neighbour] == -1) {
                distance[neighbour] = distance[node] + 1;
                pending.offer(neighbour);
            }
        }
    }
    return distance;
}
```

**Invariant.** This computes `min over all sources of dist(source, node)` in a single
O(V + E) pass, not k separate passes. It works because the queue still holds nodes in
non-decreasing distance order — seeding it with several zeros preserves that. Whenever a
question says "nearest X" and there are many X, this is the answer instead of running BFS
once per X.

### 2.6 Grid flood fill

The grid version needs no adjacency list. Neighbours are arithmetic.

```java
class Solution {
    // Four directions as two parallel arrays. Row deltas then column deltas.
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    public void floodFill(char[][] grid, int row, int col) {
        int rows = grid.length;
        int cols = grid[0].length;

        // One guard clause covers both "off the grid" and "not part of the blob".
        // Checking bounds BEFORE reading grid[row][col] is what stops the crash.
        if (row < 0 || row >= rows || col < 0 || col >= cols) return;
        if (grid[row][col] != '1') return;

        grid[row][col] = '0';    // mark visited by overwriting; no separate visited array

        for (int direction = 0; direction < 4; ++direction) {
            floodFill(grid, row + rowDelta[direction], col + colDelta[direction]);
        }
    }
}
```

**Invariants for grid flood fill.**

1. *The bounds check must come before the value read.* `grid[-1][0]` is undefined behaviour,
   and `grid[row]` on an out-of-range row will not reliably throw.
2. *Overwriting the cell IS the visited mark.* It saves an O(rows*cols) array. The cost is
   that the input is destroyed. Say this out loud: "I am mutating the input to avoid a visited
   array — tell me if the grid must survive, and I will add one." Some follow-ups (827, 1568)
   need the original, so those use a separate `visited` or an id grid.
3. *Mark before recursing, not after.* Otherwise the neighbour recurses straight back into the
   cell you came from and the recursion never ends.
4. Time O(rows * cols) for the whole sweep — each cell is turned from land to water at most
   once, so total work is bounded by the number of cells, not by the number of blobs. Space
   O(rows * cols) for the recursion stack in the worst case (one snake-shaped island).
5. 8-direction problems only change the delta arrays to length 8. Nothing else moves.

Iterative grid version, for when depth is a worry:

```java
static void floodFillIterative(char[][] grid, int startRow, int startCol) {
    int rows = grid.length;
    int cols = grid[0].length;
    final int[] rowDelta = {-1, 1, 0, 0};
    final int[] colDelta = {0, 0, -1, 1};

    Deque<int[]> pending = new ArrayDeque<>();
    grid[startRow][startCol] = '0';
    pending.push(new int[]{startRow, startCol});

    while (!pending.isEmpty()) {
        int[] cell = pending.pop();
        for (int direction = 0; direction < 4; ++direction) {
            int nextRow = cell[0] + rowDelta[direction];
            int nextCol = cell[1] + colDelta[direction];
            if (nextRow < 0 || nextRow >= rows) continue;
            if (nextCol < 0 || nextCol >= cols) continue;
            if (grid[nextRow][nextCol] != '1') continue;
            grid[nextRow][nextCol] = '0';        // mark on push
            pending.push(new int[]{nextRow, nextCol});
        }
    }
}
```

### 2.7 The outer sweep that turns one traversal into component counting

```java
static int countComponents(List<List<Integer>> adjacency) {
    int n = adjacency.size();
    boolean[] visited = new boolean[n];
    int components = 0;

    for (int node = 0; node < n; ++node) {
        if (!visited[node]) {
            ++components;                        // a node nobody reached starts a new group
            dfsRecursive(node, adjacency, visited);
        }
    }
    return components;
}
```

**Invariant.** The `if (!visited[node])` gate fires exactly once per component. It cannot fire
twice for the same component, because the first firing marks the whole component. It cannot
miss a component, because every node is examined. Total time stays O(V + E) even though the
loop runs n times, since each inner traversal only touches nodes it is the first to reach.

---

## 3. Variants

Each variant lists the trigger, the code delta against section 2, and the cost.

### 3.1 Component counting

**Trigger.** "How many islands / provinces / groups / connected components."
**Problems.** 200, 547, 323, 1267 (in disguise), 2685 (as a first step).

**Delta.** Nothing but the outer sweep of 2.7. On a grid the sweep is two nested loops wrapped
around the flood fill of 2.6. This is the recursive form; 6.1 gives the same problem with BFS.

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    private void sinkIsland(char[][] grid, int row, int col) {
        if (row < 0 || row >= grid.length) return;
        if (col < 0 || col >= grid[0].length) return;
        if (grid[row][col] != '1') return;
        grid[row][col] = '0';
        for (int direction = 0; direction < 4; ++direction) {
            sinkIsland(grid, row + rowDelta[direction], col + colDelta[direction]);
        }
    }

    public int numIslands(char[][] grid) {
        int islands = 0;
        for (int row = 0; row < grid.length; ++row) {
            for (int col = 0; col < grid[0].length; ++col) {
                if (grid[row][col] == '1') {
                    ++islands;
                    sinkIsland(grid, row, col);   // erase the blob so it is counted once
                }
            }
        }
        return islands;
    }
}
```

**Complexity.** O(rows * cols) time, O(rows * cols) worst-case stack. The `++islands` line runs
once per island, not once per cell, because `sinkIsland` erased everything reachable.

**Trap.** The grid holds `char` in LC 200, so compare against `'1'` and not `1`. Comparing
against the int `1` compiles fine and always evaluates false.

### 3.2 Component property aggregation

**Trigger.** The question wants a number per component: area, sum, minimum edge, node count,
edge count.
**Problems.** 695 (max area), 2658 (max sum), 3619 (sum divisible by k), 2492 (min edge),
2685 (nodes and edges), 827 (sizes, as a sub-step).

**Delta.** Make the traversal RETURN the aggregate, and combine children's returns.

Area (695):

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    private int areaFrom(int[][] grid, int row, int col) {
        if (row < 0 || row >= grid.length) return 0;
        if (col < 0 || col >= grid[0].length) return 0;
        if (grid[row][col] != 1) return 0;
        grid[row][col] = 0;

        int area = 1;                       // this cell
        for (int direction = 0; direction < 4; ++direction) {
            area += areaFrom(grid, row + rowDelta[direction], col + colDelta[direction]);
        }
        return area;
    }

    public int maxAreaOfIsland(int[][] grid) {
        int best = 0;
        for (int row = 0; row < grid.length; ++row) {
            for (int col = 0; col < grid[0].length; ++col) {
                if (grid[row][col] == 1) {
                    best = Math.max(best, areaFrom(grid, row, col));
                }
            }
        }
        return best;
    }
}
```

Sum of values (2658 — fish in a grid; land is 0, water carries a fish count):

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    private int fishFrom(int[][] grid, int row, int col) {
        if (row < 0 || row >= grid.length) return 0;
        if (col < 0 || col >= grid[0].length) return 0;
        if (grid[row][col] == 0) return 0;       // 0 means land, which blocks movement

        int caught = grid[row][col];
        grid[row][col] = 0;                      // mark visited AND take the fish
        for (int direction = 0; direction < 4; ++direction) {
            caught += fishFrom(grid, row + rowDelta[direction], col + colDelta[direction]);
        }
        return caught;
    }

    public int findMaxFish(int[][] grid) {
        int best = 0;
        for (int row = 0; row < grid.length; ++row) {
            for (int col = 0; col < grid[0].length; ++col) {
                if (grid[row][col] > 0) {
                    best = Math.max(best, fishFrom(grid, row, col));
                }
            }
        }
        return best;
    }
}
```

The subtle point in 2658: a cell with value 0 is land, so 0 is both "no fish" and "wall". That
collision is why setting a visited cell to 0 is safe here — an emptied water cell behaves like
land for the rest of the sweep, and the traversal already counted it.

Minimum edge weight in the component holding both endpoints (2492):

```java
class Solution {
    public int minScore(int n, int[][] roads) {
        // Adjacency stores (neighbour, weight) so the traversal can look at weights.
        List<List<int[]>> adjacency = new ArrayList<>();
        for (int i = 0; i <= n; i++) adjacency.add(new ArrayList<>());
        for (int[] road : roads) {
            adjacency.get(road[0]).add(new int[]{road[1], road[2]});
            adjacency.get(road[1]).add(new int[]{road[0], road[2]});
        }

        boolean[] visited = new boolean[n + 1];
        int smallestWeight = Integer.MAX_VALUE;

        // One BFS from city 1. Any road inside that component is usable, because
        // a path may revisit cities and roads freely.
        Deque<Integer> pending = new ArrayDeque<>();
        visited[1] = true;
        pending.offer(1);
        while (!pending.isEmpty()) {
            int city = pending.poll();
            for (int[] link : adjacency.get(city)) {
                smallestWeight = Math.min(smallestWeight, link[1]);
                if (!visited[link[0]]) {
                    visited[link[0]] = true;
                    pending.offer(link[0]);
                }
            }
        }
        return smallestWeight;
    }
}
```

*Key insight for 2492:* the "path" is allowed to repeat cities and roads, so once you are in
the component you can detour to touch the cheapest road and come back. That reduces the whole
problem to "minimum weight edge in the component containing 1". Note the `min` is taken on
every edge seen, including edges to already-visited cities — skipping those would miss the
cheapest road when it closes a cycle.

Node count and edge count per component (2685 — complete components):

```java
class Solution {
    // counts[0] = nodeCount, counts[1] = edgeEndpointCount (Java has no reference params)
    private void collect(int node, List<List<Integer>> adjacency, boolean[] visited, long[] counts) {
        visited[node] = true;
        ++counts[0];
        counts[1] += adjacency.get(node).size();   // counts each edge twice
        for (int neighbour : adjacency.get(node)) {
            if (!visited[neighbour]) {
                collect(neighbour, adjacency, visited, counts);
            }
        }
    }

    public int countCompleteComponents(int n, int[][] edges) {
        List<List<Integer>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; i++) adjacency.add(new ArrayList<>());
        for (int[] edge : edges) {
            adjacency.get(edge[0]).add(edge[1]);
            adjacency.get(edge[1]).add(edge[0]);
        }

        boolean[] visited = new boolean[n];
        int completeComponents = 0;

        for (int node = 0; node < n; ++node) {
            if (visited[node]) continue;
            long[] counts = new long[2];
            collect(node, adjacency, visited, counts);
            long nodeCount = counts[0];
            long edgeEndpointCount = counts[1];

            // A complete graph on k nodes has k*(k-1)/2 edges, so 2 * that endpoints.
            // long because nodeCount can reach 5*10^4 and the product passes int range.
            if (edgeEndpointCount == nodeCount * (nodeCount - 1)) {
                ++completeComponents;
            }
        }
        return completeComponents;
    }
}
```

Comparing endpoints against `nodeCount * (nodeCount - 1)` avoids dividing by 2 and so avoids
one place to slip. A single isolated node gives `0 == 0`, correctly complete.

Divisibility filter (3619 — count islands whose total value is divisible by k):

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    private long sumFrom(int[][] grid, int row, int col) {
        if (row < 0 || row >= grid.length) return 0;
        if (col < 0 || col >= grid[0].length) return 0;
        if (grid[row][col] == 0) return 0;          // 0 is sea

        long total = grid[row][col];                // long: 10^5 cells * 10^6 overflows int
        grid[row][col] = 0;
        for (int direction = 0; direction < 4; ++direction) {
            total += sumFrom(grid, row + rowDelta[direction], col + colDelta[direction]);
        }
        return total;
    }

    public int countIslands(int[][] grid, int k) {
        int good = 0;
        for (int row = 0; row < grid.length; ++row) {
            for (int col = 0; col < grid[0].length; ++col) {
                if (grid[row][col] > 0) {
                    long total = sumFrom(grid, row, col);
                    if (total % k == 0) ++good;      // total > 0 always, so no 0 % k trap
                }
            }
        }
        return good;
    }
}
```

**Complexity for the whole aggregation family.** O(rows * cols) or O(V + E). The aggregate adds
O(1) work per cell or per edge. The only real risk is overflow — 3619 and 2658 both need
`long` for the running sum if values reach 10^6 and the grid is large.

### 3.3 Border-elimination trick

**Trigger.** The question defines a region by what it CANNOT touch: "surrounded on all four
sides", "closed island", "cannot walk off the boundary", "enclave".
**Problems.** 130 (surrounded regions), 1254 (closed islands), 1020 (number of enclaves).

**The idea.** Do not try to prove a blob is enclosed. That would need a per-blob check with an
escape test. Instead invert it: a blob is NOT enclosed exactly when it touches the border. So
flood from every border cell first, mark everything you reach as safe, and then whatever is
left is enclosed by definition.

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    // Repaint the border-connected region so it can be told apart later.
    private void markSafe(char[][] board, int row, int col) {
        if (row < 0 || row >= board.length) return;
        if (col < 0 || col >= board[0].length) return;
        if (board[row][col] != 'O') return;
        board[row][col] = 'S';                    // S = safe, reachable from the border
        for (int direction = 0; direction < 4; ++direction) {
            markSafe(board, row + rowDelta[direction], col + colDelta[direction]);
        }
    }

    public void solve(char[][] board) {
        int rows = board.length;
        int cols = board[0].length;

        // Walk the four sides only. Interior cells are never used as a start.
        for (int row = 0; row < rows; ++row) {
            markSafe(board, row, 0);
            markSafe(board, row, cols - 1);
        }
        for (int col = 0; col < cols; ++col) {
            markSafe(board, 0, col);
            markSafe(board, rows - 1, col);
        }

        // Anything still 'O' never touched the border, so it is surrounded.
        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                if (board[row][col] == 'O') board[row][col] = 'X';
                else if (board[row][col] == 'S') board[row][col] = 'O';
            }
        }
    }
}
```

**Deltas for the two siblings.**

- **1020 (enclaves).** Same border flood, but on `int` land cells, and the answer is the number
  of `1`s left after the flood. Change `markSafe` to write `0` instead of `'S'`, then sum the
  grid.
- **1254 (closed islands).** Border-flood the land first to erase all boundary-touching
  islands, then run plain component counting (3.1) on what remains. Note 1254 uses `0` for
  land and `1` for water, which is inverted from 200 — read the statement, do not assume.

The 1254 code is the 130 code with three edits: `sinkLand` tests `grid[row][col] != 0` and
writes `1` (land is 0 here, water is 1); the border loop runs first and destroys every island
touching an edge; then a plain counting sweep over the INTERIOR only, bounded by
`row + 1 < rows` and `col + 1 < cols`, counts what survived.

**Complexity.** Still O(rows * cols). The border loop starts at most `2*rows + 2*cols` floods
but each cell is repainted at most once across all of them.

**Trap.** A one-row or one-column grid has no interior at all, so the answer is 0. The
`row + 1 < rows` bounds in step 2 handle it without a special case. Corner cells are visited
twice by the border loop, which is harmless — the second visit returns immediately.

### 3.4 Canonical shape encoding — distinct islands (694)

**Trigger.** "Two islands are the same if one can be TRANSLATED onto the other." Only
translation, no rotation.

**Two encodings work. Know both, prefer the second.**

*Encoding A — normalised coordinate set.* Subtract the anchor cell from every cell, then store
the sorted list of offsets in a set. Correct and obvious, but the comparison key is a list
of pairs, which is bulky.

*Encoding B — path signature.* Record the direction taken into each cell during DFS, plus an
explicit backtrack marker. Because the DFS always tries directions in the same fixed order and
starts at the top-left-most cell of the island (the sweep guarantees this), two islands of the
same shape produce the identical string.

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};
    private static final char[] directionName = {'U', 'D', 'L', 'R'};

    private void walk(int[][] grid, int row, int col, char arrivedBy, StringBuilder signature) {
        if (row < 0 || row >= grid.length) return;
        if (col < 0 || col >= grid[0].length) return;
        if (grid[row][col] != 1) return;

        grid[row][col] = 0;
        signature.append(arrivedBy);

        for (int direction = 0; direction < 4; ++direction) {
            walk(grid, row + rowDelta[direction], col + colDelta[direction],
                 directionName[direction], signature);
        }

        // The backtrack marker is mandatory. Without it, two different shapes
        // can produce the same letter sequence.
        signature.append('B');
    }

    public int numDistinctIslands(int[][] grid) {
        Set<String> shapes = new HashSet<>();
        for (int row = 0; row < grid.length; ++row) {
            for (int col = 0; col < grid[0].length; ++col) {
                if (grid[row][col] == 1) {
                    StringBuilder signature = new StringBuilder();
                    walk(grid, row, col, 'S', signature);   // S = start
                    shapes.add(signature.toString());
                }
            }
        }
        return shapes.size();
    }
}
```

**Why the backtrack marker matters.** Consider two islands drawn as offsets from the start:
shape P is start plus one cell right plus one cell down-from-that-right-cell; shape Q is start
plus one cell right plus one cell down-from-the-start. Without markers both emit `S R D`.
With markers, P emits `S R D B B B` and Q emits `S R B D B B` — the `B` after `R` records that
the walk returned to the start before going down. The marker encodes tree structure, and the
tree structure is the shape.

**Complexity.** O(rows * cols * L) where L is the signature length, bounded by 5 characters per
cell, so O(rows * cols) characters written in total. The `Set<String>` comparisons add a
log factor over the number of islands times the signature length. Space O(rows * cols).

### 3.5 Normalisation under rotation and reflection — distinct islands II (711)

**Trigger.** "Islands are the same if one can be rotated (90/180/270) or reflected onto the
other."

**The idea.** A path signature cannot survive rotation. Go back to coordinate sets, and pick a
CANONICAL representative: generate all 8 transforms of the shape, normalise each one by
translating it so its smallest cell sits at the origin, sort each transformed cell list, then
take the lexicographically smallest list as the shape's identity. Two shapes are the same
exactly when their canonical forms are equal.

The 8 transforms of `(row, col)` are the four rotations and their mirrors:

```
(r, c)  (r, -c)  (-r, c)  (-r, -c)  (c, r)  (c, -r)  (-c, r)  (-c, -r)
```

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    // (row, col) pair; records give equals/hashCode so List<Cell> works as a set key.
    private record Cell(int row, int col) {}

    private void collectCells(int[][] grid, int row, int col, List<Cell> cells) {
        if (row < 0 || row >= grid.length) return;
        if (col < 0 || col >= grid[0].length) return;
        if (grid[row][col] != 1) return;
        grid[row][col] = 0;
        cells.add(new Cell(row, col));
        for (int direction = 0; direction < 4; ++direction) {
            collectCells(grid, row + rowDelta[direction], col + colDelta[direction], cells);
        }
    }

    private static int compareCells(Cell a, Cell b) {
        return a.row() != b.row() ? Integer.compare(a.row(), b.row()) : Integer.compare(a.col(), b.col());
    }

    // Lexicographic comparison of two cell lists (element by element, then by length).
    private static int compareForms(List<Cell> a, List<Cell> b) {
        for (int i = 0; i < Math.min(a.size(), b.size()); i++) {
            int c = compareCells(a.get(i), b.get(i));
            if (c != 0) return c;
        }
        return Integer.compare(a.size(), b.size());
    }

    // Shift a cell list so the smallest cell (after sorting) sits at (0, 0).
    private List<Cell> normalise(List<Cell> input) {
        List<Cell> cells = new ArrayList<>(input);
        cells.sort(Solution::compareCells);
        int baseRow = cells.get(0).row();
        int baseCol = cells.get(0).col();
        List<Cell> shifted = new ArrayList<>();
        for (Cell cell : cells) {
            shifted.add(new Cell(cell.row() - baseRow, cell.col() - baseCol));
        }
        return shifted;
    }

    // The lexicographically smallest of the 8 normalised transforms.
    private List<Cell> canonicalForm(List<Cell> cells) {
        List<List<Cell>> allForms = new ArrayList<>();
        for (int i = 0; i < 8; i++) allForms.add(new ArrayList<>());
        for (Cell cell : cells) {
            int row = cell.row();
            int col = cell.col();
            allForms.get(0).add(new Cell(row, col));
            allForms.get(1).add(new Cell(row, -col));
            allForms.get(2).add(new Cell(-row, col));
            allForms.get(3).add(new Cell(-row, -col));
            allForms.get(4).add(new Cell(col, row));
            allForms.get(5).add(new Cell(col, -row));
            allForms.get(6).add(new Cell(-col, row));
            allForms.get(7).add(new Cell(-col, -row));
        }

        List<Cell> best = new ArrayList<>();
        for (int form = 0; form < 8; ++form) {
            List<Cell> candidate = normalise(allForms.get(form));
            if (best.isEmpty() || compareForms(candidate, best) < 0) best = candidate;
        }
        return best;
    }

    public int numDistinctIslands2(int[][] grid) {
        Set<List<Cell>> shapes = new HashSet<>();
        for (int row = 0; row < grid.length; ++row) {
            for (int col = 0; col < grid[0].length; ++col) {
                if (grid[row][col] == 1) {
                    List<Cell> cells = new ArrayList<>();
                    collectCells(grid, row, col, cells);
                    shapes.add(canonicalForm(cells));
                }
            }
        }
        return shapes.size();
    }
}
```

**Why "smallest of the 8" is a valid identity.** The 8 transforms form a group (the symmetries
of a square). If shape A is some transform of shape B, then the set of 8 transforms of A equals
the set of 8 transforms of B, and after normalisation both sets are identical as sets of cell
lists. Taking the minimum of an identical set gives an identical answer. That is the whole
proof, and it is short enough to say out loud.

**Complexity.** Let `cellsInIsland = m`. Per island: 8 transforms, each sorted in
O(m log m) — so O(8 m log m). Summed over all islands, O(rows * cols * log(rows * cols)).
Space O(rows * cols).

**Trap.** Normalising by subtracting `cells[0]` only works AFTER sorting, because rotation
changes which cell is smallest. Subtract-then-sort gives a different answer than sort-then-
subtract, and only the latter is canonical.

### 3.6 Deep copy of a graph via hashmap old -> new (133)

**Trigger.** The question wants a NEW structure, not a visit. "Return a deep copy."

**The idea.** Two jobs at once — traverse, and build. The hashmap is doing double duty: it is
the visited set AND the translation table from an original node to its copy. Check the map
before recursing, and cycles terminate for free.

```java
// Definition given by the problem:
// class Node { public int val; public List<Node> neighbors; public Node(int val) {...} }

class Solution {
    // Key = original node, value = its clone. Also serves as the visited set.
    private final Map<Node, Node> cloneOf = new HashMap<>();

    public Node cloneGraph(Node node) {
        if (node == null) return null;

        // Already cloned. Returning the existing clone is what breaks the cycle.
        if (cloneOf.containsKey(node)) return cloneOf.get(node);

        Node copy = new Node(node.val);
        cloneOf.put(node, copy);       // register BEFORE recursing, or a cycle loops forever

        for (Node neighbour : node.neighbors) {
            copy.neighbors.add(cloneGraph(neighbour));
        }
        return copy;
    }
}
```

**Invariant.** `cloneOf[original]` is populated before any of `original`'s neighbours are
visited. So when the recursion comes back around a cycle to `original`, the map already has an
entry and the recursion stops. Registering after the loop instead would recurse forever on any
cycle, which is every non-trivial test case.

**Complexity.** O(V + E) time — each node is cloned once, each adjacency entry appended once.
O(V) space for the map plus O(V) recursion depth.

**Trap.** The neighbour list of the clone must contain CLONES, never originals. A common slip
is `copy.neighbors = node.neighbors`, which compiles and silently shares the original nodes.

### 3.7 Reachability from a fixed start

**Trigger.** "Is there a path from source to destination?" or "can you visit all rooms?"
**Problems.** 1971, 841, 2101.

**1971 — path exists.** One traversal, early exit.

```java
class Solution {
    public boolean validPath(int n, int[][] edges, int source, int destination) {
        List<List<Integer>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; i++) adjacency.add(new ArrayList<>());
        for (int[] edge : edges) {
            adjacency.get(edge[0]).add(edge[1]);
            adjacency.get(edge[1]).add(edge[0]);
        }

        boolean[] visited = new boolean[n];
        Deque<Integer> pending = new ArrayDeque<>();
        visited[source] = true;
        pending.offer(source);

        while (!pending.isEmpty()) {
            int node = pending.poll();
            if (node == destination) return true;    // early exit, no need to finish
            for (int neighbour : adjacency.get(node)) {
                if (!visited[neighbour]) {
                    visited[neighbour] = true;
                    pending.offer(neighbour);
                }
            }
        }
        return false;
    }
}
```

Iterative BFS is the right choice here: n can be 2 * 10^5, and a recursive DFS on a path-shaped
graph would be 2 * 10^5 frames deep. Also handle `source == destination` — the code above does,
because the check happens on the first pop.

**841 — keys and rooms.** The keys in a room ARE its adjacency list, so no graph needs building
— iterate `rooms[room]` directly where 1971 iterates `adjacency[node]`. Traverse from room 0,
keep a `visitedCount`, and return `visitedCount == n`.

The edges here are DIRECTED — a key in room 3 opening room 5 does not give you a key back.
Do not symmetrise. The answer is "did one traversal from node 0 cover everything", which is a
weaker statement than "the graph is connected".

**2101 — detonate the maximum bombs.** Reach is one-way: bomb A can cover bomb B without B
covering A, because their radii differ. So build a directed graph and run a traversal from
every node.

```java
class Solution {
    public int maximumDetonation(int[][] bombs) {
        int n = bombs.length;
        List<List<Integer>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; i++) adjacency.add(new ArrayList<>());

        for (int from = 0; from < n; ++from) {
            for (int to = 0; to < n; ++to) {
                if (from == to) continue;
                long deltaX = bombs[from][0] - bombs[to][0];
                long deltaY = bombs[from][1] - bombs[to][1];
                long radius = bombs[from][2];
                // Compare squared distance to squared radius. No sqrt, no floating point.
                // long is required: 10^5 squared is 10^10, past int range.
                if (deltaX * deltaX + deltaY * deltaY <= radius * radius) {
                    adjacency.get(from).add(to);   // directed: from detonates to
                }
            }
        }

        int best = 0;
        for (int start = 0; start < n; ++start) {
            boolean[] visited = new boolean[n];
            Deque<Integer> pending = new ArrayDeque<>();
            visited[start] = true;
            pending.push(start);
            int detonated = 1;

            while (!pending.isEmpty()) {
                int bomb = pending.pop();
                for (int neighbour : adjacency.get(bomb)) {
                    if (!visited[neighbour]) {
                        visited[neighbour] = true;
                        ++detonated;
                        pending.push(neighbour);
                    }
                }
            }
            best = Math.max(best, detonated);
        }
        return best;
    }
}
```

**Complexity.** O(n^2) to build, O(n * (n + E)) = O(n^3) worst case for n traversals with
E up to n^2. With n <= 100 that is 10^6, fine. Say the bound out loud so the interviewer knows
you checked it against the constraint.

**Trap.** This is NOT a connected-components problem, and DSU is wrong here. Union-find would
merge A and B when A reaches B, losing the one-way direction and over-counting. The directed
reach is what forces one traversal per start.

### 3.8 Islands with one flip (827 — making a large island)

**Trigger.** "You may change at most one 0 to 1. What is the largest island you can get?"

**The naive plan.** For each 0, flip it and re-run 695. That is O((rows*cols)^2) — 250 * 250
grid gives 62500 zeros times 62500 cells = 3.9 * 10^9. Too slow, and the repeated work is
obvious: each re-run rediscovers islands that did not change.

**The fix.** Do the flood fill ONCE. Label every island with an id and remember each id's size.
Then for each 0, look at its up-to-4 neighbours, take the DISTINCT ids among them, and add
their sizes plus 1.

**Code delta.** Two passes instead of one. Pass 1 is the aggregation flood of 3.2 with one
change: instead of erasing a cell it writes `islandId` into it, so the label doubles as the
visited mark. Ids start at 2, because 0 is water and 1 is unlabelled land. Pass 2 never
traverses at all — it reads the 4 neighbours of each water cell. Full code and a dry run are in
6.2; it is the worked example for this variant.

**Complexity.** O(rows * cols) for the labelling pass. O(rows * cols) for the probe pass, since
each cell does at most 4 lookups into a 4-element set. Space O(rows * cols) for the size map
and the stack. Compare with O((rows * cols)^2) for the flip-and-re-run brute force.

**Traps.**
1. Grid is all 1s -> there is no 0 to flip, so pass 2 never runs. `best` must already hold the
   largest existing island, which is why pass 1 updates it.
2. Grid is all 0s -> the answer is 1, produced by `merged = 1`.
3. Using a `List<Integer>` instead of a `Set<Integer>` for the neighbour ids double-counts a U-shaped
   island that touches the same water cell from two sides.

### 3.9 Disconnect an island by removing at most 2 cells (1568)

**Trigger.** "Minimum days to disconnect the island", one cell per day, and the grid starts
with exactly one island.

**Why the answer is always 0, 1, or 2.** This is the part to argue, not memorise.

- **0** if the grid is already disconnected — zero islands or two-or-more islands.
- **Otherwise, 2 always suffices.** Take the land cell that is smallest in row-major order.
  It has at most 2 land neighbours: the cell above it and the cell to its left are both water
  or off-grid (or it would not be smallest), so only its right and below neighbours can be
  land. Remove those two and the corner cell is isolated, which means the island is split
  (unless the island had size <= 2 in total, and those cases are caught by the size check
  below). So the answer never exceeds 2.
- **1** if some single cell is an articulation point of the land graph, or the island has
  exactly one cell (removing it gives zero islands, which counts as disconnected).
- With the answer capped at 2, brute-forcing "is there a single removal that works" is cheap
  enough: O(rows * cols) candidate cells, each verified with an O(rows * cols) island count.

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    private void sink(int[][] grid, int row, int col) {
        if (row < 0 || row >= grid.length) return;
        if (col < 0 || col >= grid[0].length) return;
        if (grid[row][col] != 1) return;
        grid[row][col] = 0;
        for (int direction = 0; direction < 4; ++direction) {
            sink(grid, row + rowDelta[direction], col + colDelta[direction]);
        }
    }

    // Counts islands on a COPY so the caller's grid is untouched.
    // (C++ got the copy for free by passing the grid by value; Java must copy explicitly.)
    private int countIslands(int[][] original) {
        int[][] grid = new int[original.length][];
        for (int i = 0; i < original.length; i++) grid[i] = original[i].clone();
        int islands = 0;
        for (int row = 0; row < grid.length; ++row) {
            for (int col = 0; col < grid[0].length; ++col) {
                if (grid[row][col] == 1) {
                    ++islands;
                    sink(grid, row, col);
                }
            }
        }
        return islands;
    }

    public int minDays(int[][] grid) {
        int rows = grid.length;
        int cols = grid[0].length;

        // Day 0: maybe it is already not a single island.
        if (countIslands(grid) != 1) return 0;

        // Day 1: try removing each land cell once.
        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                if (grid[row][col] != 1) continue;
                grid[row][col] = 0;                    // remove
                int islands = countIslands(grid);
                grid[row][col] = 1;                    // put it back before the next try
                if (islands != 1) return 1;            // 0 islands or 2+ both count
            }
        }

        // Two removals always work, by the corner-cell argument.
        return 2;
    }
}
```

**Complexity.** O((rows * cols)^2) time. With rows, cols <= 30 that is 900 * 900 = 810000 cell
visits, which is nothing. Space O(rows * cols) per copy.

**Traps.**
1. `islands != 1` is the right test, not `islands >= 2`. Removing the only cell of a
   one-cell island leaves 0 islands, and the problem calls 0 islands disconnected.
2. Restore the cell after each trial. Forgetting the restore makes later trials see a
   progressively eroded grid.
3. `countIslands` takes its argument BY VALUE on purpose — that is the copy. Taking it by
   reference would destroy the caller's grid on the first call.

### 3.10 Row/column connectivity, not adjacency (1267)

**Trigger.** "Two servers communicate if they are on the same row or the same column."

That relation is not cell adjacency, so flood fill is the wrong tool. Every server in a row is
connected to every other one in that row regardless of distance. Counting per row and per
column answers it directly.

```java
class Solution {
    public int countServers(int[][] grid) {
        int rows = grid.length;
        int cols = grid[0].length;
        int[] serversInRow = new int[rows];
        int[] serversInCol = new int[cols];

        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                if (grid[row][col] == 1) {
                    ++serversInRow[row];
                    ++serversInCol[col];
                }
            }
        }

        int communicating = 0;
        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                // A server talks to someone if its row or its column holds another server.
                if (grid[row][col] == 1 &&
                    (serversInRow[row] > 1 || serversInCol[col] > 1)) {
                    ++communicating;
                }
            }
        }
        return communicating;
    }
}
```

**Complexity.** O(rows * cols) time, O(rows + cols) space. A DSU or traversal solution also
works but needs the "connect to every other server in the row" edge set, which is O(k^2) edges
per row. The counting solution is strictly better and shorter.

**Why it belongs in this file.** It is the negative example. The question smells like flood
fill and is not. Recognising that is worth a mark.

---

## 4. Hybrid patterns of this family

Where flood fill combines with something else. These are the questions that look like a
component problem and need one extra idea.

| Hybrid | Where it appears | The combination |
|---|---|---|
| Flood fill + geometry | 2101 | Distance test builds the edges, traversal counts the reach. Keep the geometry in integer arithmetic. |
| Flood fill + counting argument | 2685 | Traversal gathers node and edge counts, then a formula decides. The graph work is the easy half. |
| Flood fill + hashmap identity | 133, 694, 711, 827 | The traversal is unchanged; what varies is what you store as you walk. |
| Border flood + interior sweep | 130, 1020, 1254 | Two passes over the same grid with different start sets. |
| Label pass + probe pass | 827 | Precompute per-component data, then answer many local queries in O(1) each. This is the general shape of "remove the repeated work". |
| Traversal inside a brute force | 1568 | The outer loop is the search over removals; the traversal is the verifier. Only viable because the answer space is tiny (0/1/2) and n is 30. |
| Flood fill + modular arithmetic | 3619 | Aggregate, then filter with `% k`. Watch overflow before the modulo. |
| Flood fill + min/max over edges | 2492 | Take the aggregate on every edge scanned, including edges to visited nodes. |
| Grid as an implicit graph | 200, 695, and every grid problem here | Neighbours are `row +/- 1`, `col +/- 1`. Never materialise the adjacency list for a grid — it costs 4x memory for no gain. |
| Counting instead of connecting | 1267 | The connectivity relation is not adjacency. Recognise and switch tools. |

**The "label then probe" shape is the most reusable idea in this file.** Whenever a question is
"do something small to the grid, then re-ask a component question", the answer is almost never
to re-run the flood fill. Label components once, store per-component aggregates in a map keyed
by id, and answer each modified query by looking at the O(1) neighbourhood of the change. 827 is
the canonical instance. The same shape solves "for each cell, size of the component it would
join" and "count pairs of components a single bridge could merge".

---

## 5. Follow-up ladder

The rung an interviewer moves to after you solve the base case. Each rung lists the approach
and its cost, whether or not an assigned problem covers it.

**Rung 1 — Count the components.** (LC 200, 547, 323)
Outer sweep plus flood fill. O(V + E) or O(rows * cols). Space O(V) for visited.

**Rung 2 — Largest component.** (LC 695, 2658)
Make the traversal return its aggregate and keep a running max. Same O(V + E). No extra pass.

**Rung 3 — Aggregate with a filter.** (LC 3619)
Same as rung 2 but the aggregate is a sum tested against a predicate. Watch `long`.
Still O(rows * cols).

**Rung 4 — Merge two components with one flip.** (LC 827)
Label pass assigns ids and sizes, probe pass sums distinct neighbour ids. O(rows * cols) total.
The point of the rung is to see whether you re-run the flood fill per candidate (O(n^4)) or
precompute (O(n^2)).

**Rung 5 — Make the component disconnected.** (LC 1568)
Answer is 0, 1, or 2 by the corner argument. Brute-force the single removal.
O((rows * cols)^2) with rows, cols <= 30.

*If constraints were larger,* the single-removal check is exactly "does the land graph have an
articulation point", answerable in one pass with Tarjan's low-link DFS in O(rows * cols).
Mention this even though 30 x 30 does not need it — knowing that the brute force is a stand-in
for articulation points is the actual signal.

**Rung 6 — Count distinct shapes, translation only.** (LC 694)
Path signature with backtrack markers, stored in a `Set<String>`. O(rows * cols) characters
emitted, plus set comparison cost.

**Rung 7 — Distinct shapes under rotation and reflection.** (LC 711)
Canonical form: 8 transforms, normalise each, take the lexicographic minimum.
O(rows * cols * log(rows * cols)).

*Further rung, unassigned:* shapes up to SCALING. Signatures and coordinate sets both break,
because scaling changes the cell count. You would need to reduce the shape to its outline as a
sequence of turns and divide by the greatest common divisor of the run lengths. Worth naming as
"much harder, and not a traversal problem any more".

**Rung 8 — Components in a stream, edges arriving over time.** (unassigned in this set)
Traversal is the wrong tool. Each new edge would force a fresh O(V + E) recount, giving
O(Q * (V + E)) over Q updates. Use DSU with union by size and path compression: O(alpha(n))
amortised per edge, so O(Q alpha(n)) overall, and the component count is maintained as
`n - successfulUnions`. This is the hand-off point out of this file.

**Rung 9 — Components with DELETIONS over time.** (unassigned)
DSU cannot un-merge. Read all queries first, then process them in reverse so deletions become
insertions ("reverse-time DSU"). If the queries must be answered online, the tool is a
link-cut tree or Euler-tour tree, which is out of L4 scope — say so and stop.

**Rung 10 — Shortest distance instead of membership.** (unassigned here, but the natural pivot)
DFS gives no distance guarantee. Switch to BFS and read the layer. If many sources, use
multi-source BFS from section 2.5 for one O(V + E) pass instead of k passes. If edge weights
differ, BFS is invalid and Dijkstra is required; if weights are only 0 and 1, use a deque
(0-1 BFS) for O(V + E).

---

## 6. Worked examples

### 6.1 LC 200 — Number of Islands

**The problem.** A map is a grid of `'1'` (land) and `'0'` (water). Land cells joined
horizontally or vertically form one island. Count the islands. Grid is up to 300 x 300.

**Brute force.** For every land cell, ask whether it already belongs to a group counted earlier:
run a path search from it to each previously seen land cell, and if none is reachable, start a
new group. Cost is O((rows * cols)^2) path searches, each O(rows * cols), so
O((rows * cols)^3) — 300 x 300 makes that 7 * 10^14.

*What work is repeated.* Every land cell in the same island re-walks that entire island. A blob
of 9000 cells gets traversed 9000 times, and each traversal discovers exactly the same set. The
membership information from the first walk is thrown away.

**Intuition for the optimal.** Keep the information. The first time you touch a blob, walk it
completely and destroy it — turn its land into water. Then no later cell in the sweep can start
a second count for that blob, because the blob no longer exists. The counter increments exactly
once per blob, and every cell is erased at most once, so the total work is one pass over the
grid.

**Optimal Java.** BFS, so the recursion depth of a 300 x 300 all-land grid is not a concern.

```java
class Solution {
    public int numIslands(char[][] grid) {
        int rows = grid.length;
        int cols = grid[0].length;
        final int[] rowDelta = {-1, 1, 0, 0};
        final int[] colDelta = {0, 0, -1, 1};

        int islands = 0;

        for (int startRow = 0; startRow < rows; ++startRow) {
            for (int startCol = 0; startCol < cols; ++startCol) {
                if (grid[startRow][startCol] != '1') continue;

                ++islands;                       // first contact with a new blob
                Deque<int[]> pending = new ArrayDeque<>();
                grid[startRow][startCol] = '0';  // sink on push, so it is never re-queued
                pending.offer(new int[]{startRow, startCol});

                while (!pending.isEmpty()) {
                    int[] cell = pending.poll();

                    for (int direction = 0; direction < 4; ++direction) {
                        int nextRow = cell[0] + rowDelta[direction];
                        int nextCol = cell[1] + colDelta[direction];
                        if (nextRow < 0 || nextRow >= rows) continue;
                        if (nextCol < 0 || nextCol >= cols) continue;
                        if (grid[nextRow][nextCol] != '1') continue;

                        grid[nextRow][nextCol] = '0';
                        pending.offer(new int[]{nextRow, nextCol});
                    }
                }
            }
        }
        return islands;
    }
}
```

**Complexity.** Time O(rows * cols): each cell is examined by the sweep once and pushed at most
once. Space O(min(rows, cols) * something) in theory, O(rows * cols) in the honest worst case —
an all-land grid can hold a whole diagonal front in the queue.

**Edge cases to say out loud.**
- Empty grid or empty first row -> answer 0. Guard `grid.length == 0` if the signature allows it.
- All water -> 0. The sweep never enters the `if`.
- All land -> 1, and the queue peaks at O(rows + cols) cells.
- Single cell `[["1"]]` -> 1.
- Diagonal-only touching, e.g. `10 / 01` -> 2 islands, because diagonals are not adjacency.
- The grid holds `char`, so compare with `'1'`, not `1`.
- Input is mutated. Flag it and offer a `visited` array if the caller needs the grid intact.

**Dry run.** Input:

```
row 0:  1 1 0
row 1:  0 1 0
row 2:  0 0 1
```

| Step | Sweep cell | islands | Popped | Queue after step | Grid state (rows) | Action |
|---|---|---|---|---|---|---|
| 1 | (0,0) | 1 | — | [(0,0)] | `1 1 0 / 0 1 0 / 0 0 1` -> `0 1 0 / 0 1 0 / 0 0 1` | Land found. New island. Sink (0,0), push it |
| 2 | (0,0) | 1 | (0,0) | [(0,1)] | `0 0 0 / 0 1 0 / 0 0 1` | Up/left off grid, down (1,0) is water, right (0,1) is land -> sink and push |
| 3 | (0,0) | 1 | (0,1) | [(1,1)] | `0 0 0 / 0 0 0 / 0 0 1` | Down (1,1) is land -> sink and push. Left already water, right water |
| 4 | (0,0) | 1 | (1,1) | [] | `0 0 0 / 0 0 0 / 0 0 1` | All four neighbours water. Queue empty, island 1 done |
| 5 | (0,1) | 1 | — | [] | unchanged | Now water, skipped |
| 6 | (0,2) | 1 | — | [] | unchanged | Water, skipped |
| 7 | (1,0)-(1,2) | 1 | — | [] | unchanged | All water, skipped |
| 8 | (2,0),(2,1) | 1 | — | [] | unchanged | Water, skipped |
| 9 | (2,2) | 2 | — | [(2,2)] | `0 0 0 / 0 0 0 / 0 0 0` | Land found. New island. Sink and push |
| 10 | (2,2) | 2 | (2,2) | [] | unchanged | No land neighbours. Queue empty, island 2 done |

Answer: **2**. The counter moved only at steps 1 and 9 — once per blob — because step 2 to 4
erased the first blob before the sweep could reach cells (0,1) and (1,1).

---

### 6.2 LC 827 — Making A Large Island

**The problem.** An `n x n` grid of 0 and 1. You may change at most one 0 into a 1. Return the
size of the largest island (4-directionally connected 1s) that you can end up with.
`n <= 500`.

**Brute force.** For each 0 in the grid, flip it, run the LC 695 max-area flood fill on the
whole grid, and restore. Cost is O(n^2) candidate zeros times O(n^2) per re-run, so O(n^4).
For n = 500 that is 6.25 * 10^10.

*What work is repeated.* Flipping one 0 changes the picture in at most a 5-cell neighbourhood.
Every re-run nonetheless re-walks every island in the grid, including the far ones that could
not possibly have changed. The island sizes are recomputed from scratch n^2 times.

**Intuition for the optimal.** Compute each island's size ONCE. To do that you need a name for
each island, so paint each one with a distinct id while you flood it, and keep
`sizeOfIsland[id]`. Then a candidate 0 is answered locally: look at its up-to-4 neighbours,
collect the DISTINCT ids among them, and the merged island would be `1 + sum of those sizes`.
Two passes over the grid, O(n^2) total.

Ids must start at 2. Water is 0 and unlabelled land is 1, so 2 upward is the first free value,
and that lets the id double as the visited mark — no separate `visited` grid.

**Optimal Java.**

```java
class Solution {
    private static final int[] rowDelta = {-1, 1, 0, 0};
    private static final int[] colDelta = {0, 0, -1, 1};

    // Paints one island with islandId and returns how many cells it painted.
    private int labelIsland(int[][] grid, int row, int col, int islandId) {
        if (row < 0 || row >= grid.length) return 0;
        if (col < 0 || col >= grid[0].length) return 0;
        if (grid[row][col] != 1) return 0;      // 0 is water, >= 2 is already labelled

        grid[row][col] = islandId;
        int size = 1;
        for (int direction = 0; direction < 4; ++direction) {
            size += labelIsland(grid, row + rowDelta[direction],
                                col + colDelta[direction], islandId);
        }
        return size;
    }

    public int largestIsland(int[][] grid) {
        int rows = grid.length;
        int cols = grid[0].length;

        Map<Integer, Integer> sizeOfIsland = new HashMap<>();
        int nextIslandId = 2;
        int best = 0;                            // holds the answer when there is no 0 to flip

        // Pass 1: name every island and record its size.
        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                if (grid[row][col] == 1) {
                    int size = labelIsland(grid, row, col, nextIslandId);
                    sizeOfIsland.put(nextIslandId, size);
                    best = Math.max(best, size);
                    ++nextIslandId;
                }
            }
        }

        // Pass 2: for each water cell, merge the distinct islands touching it.
        for (int row = 0; row < rows; ++row) {
            for (int col = 0; col < cols; ++col) {
                if (grid[row][col] != 0) continue;

                Set<Integer> neighbourIds = new HashSet<>();   // set, because two sides can be the same island
                for (int direction = 0; direction < 4; ++direction) {
                    int nextRow = row + rowDelta[direction];
                    int nextCol = col + colDelta[direction];
                    if (nextRow < 0 || nextRow >= rows) continue;
                    if (nextCol < 0 || nextCol >= cols) continue;
                    if (grid[nextRow][nextCol] >= 2) {
                        neighbourIds.add(grid[nextRow][nextCol]);
                    }
                }

                int merged = 1;                  // the cell we just flipped
                for (int islandId : neighbourIds) merged += sizeOfIsland.get(islandId);
                best = Math.max(best, merged);
            }
        }
        return best;
    }
}
```

**Complexity.** Time O(n^2): pass 1 paints each cell once, pass 2 does at most 4 lookups and a
4-element set per cell. Space O(n^2) for the size map and the recursion stack. Swap the
recursion for the iterative flood of 2.6 if 500 x 500 all-land depth is a worry — 250000 frames
is genuinely risky.

**Edge cases to say out loud.**
- Grid is all 1s -> no 0 exists, pass 2 never fires. `best` from pass 1 carries the answer.
- Grid is all 0s -> pass 1 records nothing, pass 2 gives `merged = 1`. Answer 1.
- `n == 1`: `[[0]]` -> 1, `[[1]]` -> 1.
- A 0 with two neighbours in the SAME island -> the set collapses them. A list would
  double-count.
- A 0 with no land neighbours -> `merged = 1`, correct.
- The answer may equal an existing island, when flipping helps nothing.

**Dry run.** Input:

```
row 0:  1 1 0
row 1:  1 0 1
row 2:  0 1 1
```

Pass 1 — labelling. The "stack" column is the recursion stack of `labelIsland`.

| Step | Sweep cell | id | Recursion stack (row,col) | Grid after | Returned size | Action |
|---|---|---|---|---|---|---|
| 1 | (0,0) | 2 | [(0,0)] | `2 1 0 / 1 0 1 / 0 1 1` | — | Land. Paint 2, recurse |
| 2 | — | 2 | [(0,0),(1,0)] | `2 1 0 / 2 0 1 / 0 1 1` | — | Down is land. Paint 2 |
| 3 | — | 2 | [(0,0),(1,0)] | unchanged | 1 from (1,0) | (1,0) has no unlabelled neighbour, returns 1 |
| 4 | — | 2 | [(0,0),(0,1)] | `2 2 0 / 2 0 1 / 0 1 1` | — | Right of (0,0) is land. Paint 2 |
| 5 | — | 2 | [(0,0)] | unchanged | 1 from (0,1) | (0,1) has no unlabelled neighbour, returns 1 |
| 6 | (0,0) | 2 | [] | unchanged | **3** | `sizeOfIsland[2] = 3`, best = 3 |
| 7 | (0,1),(0,2),(1,0),(1,1) | — | [] | unchanged | — | Value is 2 or 0, so skipped |
| 8 | (1,2) | 3 | [(1,2)] | `2 2 0 / 2 0 3 / 0 1 1` | — | Land. Paint 3, recurse |
| 9 | — | 3 | [(1,2),(2,2)] | `2 2 0 / 2 0 3 / 0 1 3` | — | Down is land. Paint 3 |
| 10 | — | 3 | [(1,2),(2,2),(2,1)] | `2 2 0 / 2 0 3 / 0 3 3` | — | Left of (2,2) is land. Paint 3 |
| 11 | — | 3 | [(1,2)] | unchanged | 2 from (2,2) | (2,1) returns 1, so (2,2) returns 2 |
| 12 | (1,2) | 3 | [] | unchanged | **3** | `sizeOfIsland[3] = 3`, best = 3 |
| 13 | (2,0),(2,1),(2,2) | — | [] | unchanged | — | Value is 0 or 3, so skipped |

Grid after pass 1: `2 2 0 / 2 0 3 / 0 3 3`. Sizes: `{2: 3, 3: 3}`. best = 3.

Pass 2 — probing every water cell.

| Step | Water cell | Neighbour values | Distinct ids | merged | best | Action |
|---|---|---|---|---|---|---|
| 14 | (0,2) | up off grid, down 3, left 2, right off grid | {2, 3} | 1 + 3 + 3 = 7 | **7** | Flipping here joins both islands |
| 15 | (1,1) | up 2, down 3, left 2, right 3 | {2, 3} | 1 + 3 + 3 = 7 | 7 | Four land neighbours but only two islands. The set is what stops 1+3+3+3+3=13 |
| 16 | (2,0) | up 2, down off grid, left off grid, right 3 | {2, 3} | 1 + 3 + 3 = 7 | 7 | Ties the best |

Answer: **7**. Step 15 is the row that punishes a `List<Integer>` instead of a `Set<Integer>` — the
same island id appears twice in the neighbour list, and summing the raw list would report 13.

---

## 7. Assigned-problems table

| LC | Title | Recognition cue (one line) | Variant | Key trap | Likely follow-up |
|---|---|---|---|---|---|
| 133 | Clone Graph | "Return a deep copy of the graph" | hashmap old -> new during DFS (3.6) | Register the clone in the map BEFORE recursing, or a cycle loops forever | Clone with random pointers; clone a directed graph; clone iteratively with BFS |
| 200 | Number of Islands | "How many islands" on a char grid | component counting (3.1) | Grid is `char`, compare to `'1'` not `1`; diagonals are not neighbours | 695 largest, 827 one flip, 305 islands added over time (-> DSU) |
| 695 | Max Area of Island | "Maximum area of an island" | area aggregation (3.2) | Return the area from the recursion; do not use a global that is never reset | 827; largest island of a given shape; k-th largest |
| 130 | Surrounded Regions | "Regions surrounded on all four sides are captured" | border elimination (3.3) | Do not flood from the interior; needs a third marker character | 1020, 1254; capture regions surrounded by a specific colour |
| 1254 | Number of Closed Islands | "Islands not touching the boundary" | border elimination + counting (3.3) | 0 is LAND and 1 is water here, inverted from 200 | Count closed islands of area >= k; 1020 |
| 1020 | Number of Enclaves | "Land cells you cannot walk off the boundary from" | border elimination + sum (3.3) | Answer is a cell count, not an island count | 1254; minimum flips to create an enclave |
| 547 | Number of Provinces | "n x n `isConnected` matrix, count groups" | component counting on a matrix (3.1) | Scan the upper triangle only; the diagonal is a self-loop | 323; 2685 complete components; DSU version |
| 323 | Connected Components in Undirected Graph | "Count connected components from an edge list" | component counting (3.1) | Push both directions when building adjacency | 2685; components after each edge is added (-> DSU) |
| 1971 | Find if Path Exists in Graph | "Is there a valid path from source to destination" | reachability with early exit (3.7) | n up to 2*10^5, so use iterative BFS/DFS not recursion; `source == destination` is true | Shortest path length (-> BFS layers); path with a forbidden node |
| 841 | Keys and Rooms | "Can you visit all the rooms" | reachability from a fixed start (3.7) | Edges are DIRECTED; do not symmetrise. Test `visitedCount == n` | Minimum keys to add; can you visit all rooms from any single start |
| 2101 | Detonate the Maximum Bombs | "Chain reaction, each bomb has a radius" | directed reach, one traversal per start (3.7) | Reach is ONE-WAY, so DSU is wrong. Use `long` for squared distance | Minimum bombs to detonate all; SCC condensation for a tighter bound |
| 694 | Number of Distinct Islands | "Distinct shapes, translation only" | path signature (3.4) | The backtrack marker `'B'` is mandatory; direction order must be fixed | 711 with rotation/reflection; count occurrences of each shape |
| 711 | Number of Distinct Islands II | "Same after rotation or reflection" | 8-transform canonical form (3.5) | Sort THEN subtract the anchor; the other order is not canonical | Shapes up to scaling; count distinct shapes of a given size |
| 2658 | Maximum Number of Fish in a Grid | "Collect fish from one connected water region" | sum aggregation (3.2) | Value 0 means land AND no fish; setting a visited cell to 0 is safe because of that | Two fishers starting anywhere; a move budget (-> BFS layers) |
| 3619 | Count Islands With Total Value Divisible by K | "Islands whose total value is divisible by k" | sum aggregation + filter (3.2) | Use `long` before the `% k`; sea is 0 so a sum is never 0 | Count islands with sum in a range; maximum such sum |
| 827 | Making A Large Island | "Change at most one 0 to 1" | label pass + probe pass (3.8) | Use a `set` of neighbour ids; keep `best` from pass 1 for the all-1s grid | Flip two zeros; flip one to minimise the island count |
| 1568 | Minimum Days to Disconnect Island | "Minimum days to disconnect the island" | brute force one removal, answer <= 2 (3.9) | Test `islands != 1`, not `>= 2`; restore the cell after each trial | Articulation points in O(rows*cols) with Tarjan; disconnect a general graph (min vertex cut) |
| 1267 | Count Servers that Communicate | "Same row or same column" | row/column bucket counts (3.10) | This is NOT flood fill; adjacency is irrelevant | Same-row-or-column groups as components; k servers per group |
| 2685 | Count the Number of Complete Components | "Every pair in the group is directly connected" | node + edge counts per component (3.2) | Adjacency sizes count each edge twice; compare to `k*(k-1)` | Count components that are trees (`edges == nodes - 1`); count cycles |
| 2492 | Minimum Score of a Path Between Two Cities | "Minimum distance road on a path from 1 to n" | min-edge aggregation (3.2) | Take the `min` on EVERY edge seen, including edges to visited nodes; paths may repeat | Maximum minimum edge (-> binary search or Kruskal); second minimum |

---

## 8. Tradeoffs and limitations

### 8.1 When flood fill is the wrong tool

| Situation | Why traversal fails | What replaces it |
|---|---|---|
| Edges arrive over time and the component count is asked after each one | A full recount is O(V + E) per query, so O(Q(V+E)) total | DSU with union by size and path compression. O(alpha(n)) amortised per union. Maintain the count as `n - successfulUnions` |
| Edges are REMOVED over time | DSU cannot split, and re-running traversal per deletion is O(Q(V+E)) | Read all queries, process in reverse so deletions become insertions ("reverse-time DSU"). If it must be online, link-cut / Euler-tour trees — out of L4 scope, say so |
| The question asks how FAR, not whether | DFS visit order carries no distance information | BFS layers. Many sources -> multi-source BFS in one pass (2.5) |
| Edge weights differ | BFS's "popped means final" invariant breaks | Dijkstra with a priority queue, O((V+E) log V). Weights only 0/1 -> deque 0-1 BFS, O(V+E) |
| Connectivity is a relation, not adjacency (same row, same colour, same prefix) | There is no local neighbour set to walk | Bucket by the key and count, as in 1267. Or add a virtual node per bucket and then traverse the bipartite graph |
| Recursion depth exceeds the stack | 250000 frames on a 500x500 all-land grid can overflow the stack | Iterative flood with an explicit `Deque<int[]>` used as a stack (2.6), or BFS |
| The graph is directed and you need "mutually reachable" | Undirected components are the wrong notion; a directed traversal from one node is not symmetric | Strongly connected components — Tarjan or Kosaraju, O(V+E). 2101 shows the trap of applying DSU to a directed reach |
| Only a count of components is needed on a huge implicit graph | Materialising the adjacency list costs more than the traversal | Keep neighbours implicit — compute them arithmetically, as every grid problem here does |

### 8.2 BFS versus DFS, honestly

| | BFS | DFS |
|---|---|---|
| Shortest path, unit weights | Yes | No |
| Memory peak | Widest layer, up to O(V) | Deepest path, up to O(V) |
| Stack overflow risk | None (explicit queue) | Real, if recursive |
| Path signature for shape encoding | Awkward — no natural backtrack point | Natural (3.4) |
| Returning a per-component aggregate | Needs an accumulator variable | Falls out of the return value |
| Early exit on a target | Clean, and the first hit is the closest | Clean, but the first hit may be far |
| Code length for plain reachability | Same | Same |

Rule of thumb: DFS for *shape and aggregation*, BFS for *distance and depth safety*.

### 8.3 DSU versus traversal for static component counting

For a graph that never changes, both are O(V + E)-ish and both are acceptable. Traversal is
usually shorter to write and easier to extend with an aggregate. DSU wins when:

- edges arrive incrementally (rung 8),
- you need to answer many "are these two in the same group" queries — O(alpha(n)) each versus
  a fresh traversal,
- the nodes are not small integers and you would otherwise build an adjacency list just to walk
  it once.

DSU loses when the question needs the *shape* of the component, an ordered walk, or distances.
It has no notion of a path.

### 8.4 Cost of the marking choice

| Marking strategy | Extra space | Destroys input | Use when |
|---|---|---|---|
| Overwrite the cell (`grid[r][c] = '0'`) | 0 | Yes | The grid is disposable and you only need a count or an aggregate (200, 695, 1254, 2658, 3619) |
| Separate `visited` grid | O(rows * cols) bools | No | The caller needs the grid, or you make several passes over the original (1568) |
| Write an id into the cell | 0, plus O(components) for the size map | Yes, but recoverably (`>= 2` means land) | You need per-component identity later (827) |
| Hashmap keyed by node | O(V) | No | Nodes are pointers or non-contiguous keys (133) |

### 8.5 Overflow and type checklist

- 3619, 2658: island sums can exceed `int`. Use `long` for the accumulator.
- 2101: squared distances reach 10^10 with coordinates up to 10^5. Cast to `long` BEFORE
  multiplying, not after.
- 2685: `nodeCount * (nodeCount - 1)` with n up to 5 * 10^4 reaches 2.5 * 10^9, past `int`.
  Either use `long` or compare edge counts a different way.
- 200: the grid is `char`, so `'1'` and `'0'`, never `1` and `0`.
- 1254: land is 0, water is 1 — inverted from every other grid problem in this set.
