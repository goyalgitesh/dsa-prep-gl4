# 04 — Unweighted & Grid Shortest Paths (BFS · multi-source · 0-1 BFS · minimax/maximin)

Family: every shortest-path question where the weights are **not** general positive numbers.
That covers four tools. Unit BFS, multi-source BFS, 0-1 BFS, and the bottleneck-path trio.
Weighted sums live in file 05. Bitmask states live in file 10.

Assigned problems: 1368, 2290, 3286, 2577, 3341, 778, 1631, 1102, 2812, 1970, 2503, 3243, 2045.

---

## 1. Mini decision map

Read the statement. Ask one question: **what is being minimised?**

```
What does the answer count?
│
├─ NUMBER OF MOVES / STEPS / EDGES (every move costs the same)
│   ├─ one start ....................... plain BFS                       O(V+E)
│   ├─ many starts, "nearest of any" ... multi-source BFS                O(V+E)
│   ├─ a move is only legal under a
│   │   condition on carried state ..... BFS over (node, state)          O(V·S + E·S)
│   └─ board is implicit (dice, jumps).. BFS on the implicit graph       (LC 909)
│
├─ SUM OF WEIGHTS, and the weight set is exactly {0, 1}
│   └─ 0-1 BFS with a deque .............................................. O(V+E)
│        0-edge -> addFirst,  1-edge -> add
│        (1368, 2290, 3286)
│
├─ SUM OF WEIGHTS, weights are arbitrary and >= 0
│   └─ NOT this file. Dijkstra -> file 05. Includes the "you may wait"
│      arrival-time family (2577, 3341) because the relax step still adds.
│
└─ THE WORST SINGLE STEP ON THE PATH (a bottleneck, not a sum)
    ├─ minimise the MAXIMUM cell/edge ... MINIMAX   (778, 1631, 1970, 3286-as-minimax)
    └─ maximise the MINIMUM cell/edge ... MAXIMIN   (1102, 2812, 2503)
         both are solved by the SAME THREE interchangeable tools -> §1.2
```

The tell for a bottleneck problem is that the answer is **a value that already appears in the
input**, not a sum of values. "The water level you must wait for." "The largest step you must
climb." "The weakest link on the route." If adding a second identical cell to the path does
not change the answer, it is a bottleneck problem.

### 1.1 The boundary you must be able to state

| Weights | Tool | Why the cheaper tool stops working |
|---|---|---|
| all 1 | BFS | — |
| {0, 1} | 0-1 BFS | a 0-edge would let BFS reach a node at the *same* level after the level closed |
| {0..C}, C small | Dial's buckets, C+1 buckets | deque only holds two distance values; buckets hold C+1 |
| any >= 0 | Dijkstra | no bounded structure works, need a heap |
| any, negatives allowed | Bellman-Ford | Dijkstra's "popped is final" invariant breaks |

### 1.2 The bottleneck trio — three tools, one objective

All three answer "minimise the maximum step" (or the mirror). Pick by the shape of the query,
not by taste.

| Tool | Shape | Time | Gives you | Needs |
|---|---|---|---|---|
| **Binary search on the answer + BFS/DFS reachability** | try a threshold, ask "reachable using only steps <= t?" | O((V+E) · log W) | one source-target answer per search | monotonicity only |
| **Modified Dijkstra (relax with max/min instead of +)** | one pass, heap ordered by best bottleneck | O(E log V) | bottleneck from the source to **every** node | the relax proof re-argued |
| **Sort values + DSU, add until source and target connect** | grow the graph by increasing value | O(V·α + V log V) | one connectivity answer, and *all* thresholds for free if you record them | offline (you may reorder work) |

**When to pick which**

| Situation | Pick | Reason |
|---|---|---|
| Single source, single target, one query | binary search + BFS | shortest to write, hardest to get wrong |
| You need the bottleneck to every node | modified Dijkstra | one pass produces the whole array |
| Interviewer says "and now 10^5 queries with different thresholds" | sort + DSU, answer offline | each query is one pointer advance, no re-search |
| Cells are **removed** over time (destruction) | reverse time + DSU | DSU cannot delete, so run the timeline backwards (1970) |
| Values are huge / real numbers | modified Dijkstra or DSU | binary search needs a value list or an epsilon |
| You must also report the path | modified Dijkstra with `parent[]` | binary search only says yes/no |
| W (the value range) is small, V is large | binary search | log W is tiny, and the feasibility check is a plain BFS |

Say this out loud in the interview: *"minimise-the-maximum is monotone, so I have three
options — binary search plus a reachability check, a Dijkstra whose relaxation takes a max
instead of a sum, or Kruskal-style union-find over sorted values. They are the same idea
viewed three ways. I will use X because Y."* That single sentence is most of the signal.

---

## 2. Core algorithms and their invariants

### 2.1 Plain BFS — "first visit is the shortest visit"

**Invariant.** The queue holds nodes in non-decreasing distance order, and it contains at most
two distinct distance values at any time. Therefore the first time a node is dequeued (or
equivalently, the first time it is discovered) its recorded distance is final and minimal.

**The one rule people break.** Mark a node visited **when you push it**, not when you pop it.
If you mark on pop, a node sitting in the queue can be pushed again by a second neighbour
before it is popped, and the queue degenerates to O(V·E) work with duplicated frontier.

```java
// Unit BFS on a grid. Returns steps from start to target, or -1.
static int shortestSteps(int[][] grid,
                         int startRow, int startCol,
                         int targetRow, int targetCol) {
    final int rows = grid.length, cols = grid[0].length;
    final int[] rowStep = {1, -1, 0, 0};
    final int[] colStep = {0, 0, 1, -1};

    int[][] distance = new int[rows][cols];
    for (int[] r : distance) Arrays.fill(r, -1);
    ArrayDeque<int[]> frontier = new ArrayDeque<>();

    distance[startRow][startCol] = 0;
    frontier.add(new int[]{startRow, startCol});

    while (!frontier.isEmpty()) {
        int[] cur = frontier.poll();
        int row = cur[0], col = cur[1];
        if (row == targetRow && col == targetCol) return distance[row][col];

        for (int dir = 0; dir < 4; ++dir) {
            int nextRow = row + rowStep[dir];
            int nextCol = col + colStep[dir];
            if (nextRow < 0 || nextRow >= rows) continue;
            if (nextCol < 0 || nextCol >= cols) continue;
            if (grid[nextRow][nextCol] == 1) continue;      // blocked cell
            if (distance[nextRow][nextCol] != -1) continue;  // already settled

            // Mark on PUSH. Marking on pop lets the same cell enter twice.
            distance[nextRow][nextCol] = distance[row][col] + 1;
            frontier.add(new int[]{nextRow, nextCol});
        }
    }
    return -1;
}
```

### 2.2 Multi-source BFS — one virtual super-source

**The idea.** Add an imaginary node connected to every source with a 0-weight edge. Running
BFS from that imaginary node is identical to seeding the queue with **all** sources at
distance 0 and never creating the node at all.

**Why it is correct.** With all sources at distance 0, the queue still holds non-decreasing
distances, so the BFS invariant is untouched. The value you compute at each cell is
`min over all sources of dist(source, cell)`, which is exactly "distance to the nearest
source".

**Cost.** Still O(V+E) total, not O(sources · (V+E)). This is the whole point. Running BFS
once per source is the brute force you should name and then discard.

```java
// Manhattan-style distance from every cell to its NEAREST source cell.
// Used by 2812 (distance to nearest thief) and 542 / 1162.
static int[][] distanceToNearestSource(int[][] grid) {
    final int rows = grid.length, cols = grid[0].length;
    final int[] rowStep = {1, -1, 0, 0};
    final int[] colStep = {0, 0, 1, -1};

    int[][] distance = new int[rows][cols];
    for (int[] r : distance) Arrays.fill(r, -1);
    ArrayDeque<int[]> frontier = new ArrayDeque<>();

    // Every source starts at distance 0. This IS the super-source.
    for (int row = 0; row < rows; ++row)
        for (int col = 0; col < cols; ++col)
            if (grid[row][col] == 1) {
                distance[row][col] = 0;
                frontier.add(new int[]{row, col});
            }

    while (!frontier.isEmpty()) {
        int[] cur = frontier.poll();
        int row = cur[0], col = cur[1];
        for (int dir = 0; dir < 4; ++dir) {
            int nextRow = row + rowStep[dir];
            int nextCol = col + colStep[dir];
            if (nextRow < 0 || nextRow >= rows) continue;
            if (nextCol < 0 || nextCol >= cols) continue;
            if (distance[nextRow][nextCol] != -1) continue;
            distance[nextRow][nextCol] = distance[row][col] + 1;
            frontier.add(new int[]{nextRow, nextCol});
        }
    }
    return distance;
}
```

### 2.3 0-1 BFS — the deque stays sorted

**Setup.** Every edge weight is 0 or 1. Use a `deque`. A 0-edge does `addFirst`. A 1-edge
does `addLast`.

**Invariant (state it, then prove it).** At every moment the distance values inside the deque
are non-decreasing front to back, and they take **at most two distinct values**: some `d` and
`d+1`, with all the `d` entries before all the `d+1` entries.

**Proof by induction on the operations.**

- *Base.* The deque holds only the source with distance 0. One value, sorted.
- *Step.* Suppose the deque holds `d` then `d+1`. We pop the front, whose distance is `d`
  (the minimum). We relax its edges.
  - A 0-edge gives the neighbour distance `d`. We `addFirst`, so it goes in front of every
    remaining `d`. The sequence is still `d, ..., d, d+1, ..., d+1`.
  - A 1-edge gives the neighbour distance `d+1`. We `addLast`, and the back of the deque is
    at most `d+1` already, so appending `d+1` keeps it sorted and introduces no third value.
- If the deque had only `d` values, a 1-edge push introduces `d+1` for the first time. Still
  two values.

**The consequence.** The front of the deque is always a minimum-distance entry. That is
exactly what Dijkstra's heap gives you, so the same "popped node is final" argument applies —
without a heap, and without the log factor.

**Practical detail.** Use lazy skipping. When you pop, compare the stored distance against the
current best and `continue` if it is stale, because a node can be inserted more than once.

```java
// 0-1 BFS skeleton on a grid. cost(from, to) must return 0 or 1.
// Returns the minimum total cost from (0,0) to (rows-1, cols-1).
// cost.apply(row, col, nextRow, nextCol) -> 0 or 1.
interface Cost4 { int apply(int r, int c, int nr, int nc); }

static int zeroOneBfs(int rows, int cols, Cost4 cost) {
    final int[] rowStep = {1, -1, 0, 0};
    final int[] colStep = {0, 0, 1, -1};

    int[][] best = new int[rows][cols];
    for (int[] r : best) Arrays.fill(r, Integer.MAX_VALUE);
    ArrayDeque<int[]> frontier = new ArrayDeque<>();

    best[0][0] = 0;
    frontier.addLast(new int[]{0, 0});

    while (!frontier.isEmpty()) {
        int[] cur = frontier.pollFirst();
        int row = cur[0], col = cur[1];
        int here = best[row][col];

        for (int dir = 0; dir < 4; ++dir) {
            int nextRow = row + rowStep[dir];
            int nextCol = col + colStep[dir];
            if (nextRow < 0 || nextRow >= rows) continue;
            if (nextCol < 0 || nextCol >= cols) continue;

            int stepCost = cost.apply(row, col, nextRow, nextCol);
            if (here + stepCost >= best[nextRow][nextCol]) continue;

            best[nextRow][nextCol] = here + stepCost;
            // A free step keeps the same distance, so it belongs at the FRONT.
            if (stepCost == 0) frontier.addFirst(new int[]{nextRow, nextCol});
            else               frontier.addLast(new int[]{nextRow, nextCol});
        }
    }
    return best[rows - 1][cols - 1];
}
```

### 2.4 Binary search on the answer + a reachability check

**When it applies.** The predicate `canReach(threshold)` must be **monotone**: once it is true
for some threshold, it is true for every larger threshold.

**Why minimax is monotone.** Let `canReach(t)` mean "a path exists using only cells with value
<= t". If a path exists under `t`, every cell on it has value <= t <= t+1, so the same path is
legal under `t+1`. So `canReach` is `false...false true...true` and the boundary is binary
searchable. The mirror argument covers maximin (`canReach(t)` = "a path exists using only
cells with value >= t" is monotone **decreasing**, so binary search on the flipped predicate).

**Why the same argument fails for a sum.** For "minimise the total cost", raising an allowance
on a *single edge* does not monotonically change whether a *total* budget is met, so you
cannot binary search a per-edge threshold. Sums need Dijkstra.

**The search space.** Binary search over the sorted distinct values that appear in the input,
not over the numeric range, when values are sparse or huge. Over `[0, maxValue]` when the
range is small — simpler and usually what you want in an interview.

```java
// Minimise the maximum cell value on a path from (0,0) to (rows-1, cols-1).
// Tool 1 of the trio: binary search + BFS feasibility.
static int minimaxByBinarySearch(int[][] grid) {
    final int rows = grid.length, cols = grid[0].length;

    int low = 0, high = 0;
    for (int[] row : grid) for (int value : row) high = Math.max(high, value);

    // Invariant: canReach(high) is true, canReach(low - 1) is false.
    while (low < high) {
        int middle = low + (high - low) / 2;
        if (canReach(grid, middle)) high = middle;
        else                        low = middle + 1;
    }
    return low;
}

// Can we walk from corner to corner touching only cells <= threshold?
static boolean canReach(int[][] grid, int threshold) {
    final int rows = grid.length, cols = grid[0].length;
    final int[] rowStep = {1, -1, 0, 0};
    final int[] colStep = {0, 0, 1, -1};

    if (grid[0][0] > threshold) return false;
    boolean[][] seen = new boolean[rows][cols];
    ArrayDeque<int[]> frontier = new ArrayDeque<>();
    seen[0][0] = true;
    frontier.add(new int[]{0, 0});
    while (!frontier.isEmpty()) {
        int[] cur = frontier.poll();
        int row = cur[0], col = cur[1];
        if (row == rows - 1 && col == cols - 1) return true;
        for (int dir = 0; dir < 4; ++dir) {
            int nextRow = row + rowStep[dir];
            int nextCol = col + colStep[dir];
            if (nextRow < 0 || nextRow >= rows) continue;
            if (nextCol < 0 || nextCol >= cols) continue;
            if (seen[nextRow][nextCol]) continue;
            if (grid[nextRow][nextCol] > threshold) continue;
            seen[nextRow][nextCol] = true;
            frontier.add(new int[]{nextRow, nextCol});
        }
    }
    return false;
}
```

### 2.5 Modified Dijkstra for a bottleneck

**The change.** Plain Dijkstra relaxes with `candidate = dist[u] + weight`. A minimax Dijkstra
relaxes with `candidate = max(dist[u], value[v])`. A maximin Dijkstra relaxes with
`candidate = min(dist[u], value[v])` and uses a **max**-heap.

**Why "popped is final" still holds.** Dijkstra's proof only needs that extending a path never
*improves* the path's key. For a sum this is "weights are non-negative". For a bottleneck it is
`max(x, y) >= x` — extending a path can only keep the maximum the same or raise it. So the
smallest key on the heap can never be beaten later, and the popped entry is final. Say exactly
this sentence when the interviewer asks why Dijkstra is valid here.

```java
// Tool 2 of the trio: bottleneck Dijkstra.
// Returns the minimum possible maximum cell value on a corner-to-corner path.
static int minimaxByDijkstra(int[][] grid) {
    final int rows = grid.length, cols = grid[0].length;
    final int[] rowStep = {1, -1, 0, 0};
    final int[] colStep = {0, 0, 1, -1};

    // bottleneck[r][c] = smallest possible "largest value seen" on a path here.
    int[][] bottleneck = new int[rows][cols];
    for (int[] r : bottleneck) Arrays.fill(r, Integer.MAX_VALUE);
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));   // min-heap by bottleneck

    bottleneck[0][0] = grid[0][0];
    heap.add(new int[]{grid[0][0], 0, 0});

    while (!heap.isEmpty()) {
        int[] top = heap.poll();
        int worstSoFar = top[0], row = top[1], col = top[2];
        if (worstSoFar > bottleneck[row][col]) continue;   // stale entry
        if (row == rows - 1 && col == cols - 1) return worstSoFar;

        for (int dir = 0; dir < 4; ++dir) {
            int nextRow = row + rowStep[dir];
            int nextCol = col + colStep[dir];
            if (nextRow < 0 || nextRow >= rows) continue;
            if (nextCol < 0 || nextCol >= cols) continue;

            // The key is a MAX, not a sum. That is the only change.
            int candidate = Math.max(worstSoFar, grid[nextRow][nextCol]);
            if (candidate >= bottleneck[nextRow][nextCol]) continue;
            bottleneck[nextRow][nextCol] = candidate;
            heap.add(new int[]{candidate, nextRow, nextCol});
        }
    }
    return -1;
}
```

### 2.6 Sort + DSU for a bottleneck (offline)

**The idea.** Sort the cells (or edges) by value ascending. Add them one at a time. The moment
the source and the target land in the same DSU component, the value you just added is the
answer, because adding values in increasing order means the largest value in the component is
the last one added.

**Why it is Kruskal.** The minimax path value between two nodes equals the largest edge on the
path between them in the **minimum spanning tree**. Kruskal builds the MST by adding sorted
edges with DSU. Stopping early at the moment `s` and `t` connect is the same computation
truncated. If the interviewer asks "why is the MST path optimal", answer with the cycle
property: for any cycle, the heaviest edge is never needed for a minimax path.

**When it is the wrong tool.** DSU cannot delete. If the problem removes cells over time,
reverse the timeline and add them back (that is 1970). And DSU cannot tell you a distance, only
connectivity — so it never solves a plain shortest-path question.

```java
static class DisjointSet {
    int[] parent, componentSize;
    DisjointSet(int count) {
        parent = new int[count];
        componentSize = new int[count];
        Arrays.fill(componentSize, 1);
        for (int node = 0; node < count; ++node) parent[node] = node;
    }
    int find(int node) {
        while (parent[node] != node) {
            parent[node] = parent[parent[node]];   // path halving
            node = parent[node];
        }
        return node;
    }
    boolean unite(int left, int right) {
        int leftRoot = find(left), rightRoot = find(right);
        if (leftRoot == rightRoot) return false;
        if (componentSize[leftRoot] < componentSize[rightRoot]) { int t = leftRoot; leftRoot = rightRoot; rightRoot = t; }
        parent[rightRoot] = leftRoot;
        componentSize[leftRoot] += componentSize[rightRoot];
        return true;
    }
    int sizeOf(int node) { return componentSize[find(node)]; }
}

// Tool 3 of the trio: add cells in increasing value order until the corners connect.
static int minimaxByDisjointSet(int[][] grid) {
    final int rows = grid.length, cols = grid[0].length;
    final int[] rowStep = {1, -1, 0, 0};
    final int[] colStep = {0, 0, 1, -1};
    // identify(row, col) = row * cols + col

    int[][] cellsByValue = new int[rows * cols][];      // {value, id}
    for (int row = 0; row < rows; ++row)
        for (int col = 0; col < cols; ++col)
            cellsByValue[row * cols + col] = new int[]{grid[row][col], row * cols + col};
    Arrays.sort(cellsByValue, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));

    DisjointSet sets = new DisjointSet(rows * cols);
    boolean[] added = new boolean[rows * cols];

    for (int[] cell : cellsByValue) {
        int value = cell[0], id = cell[1];
        int row = id / cols, col = id % cols;
        added[id] = true;
        for (int dir = 0; dir < 4; ++dir) {
            int nextRow = row + rowStep[dir];
            int nextCol = col + colStep[dir];
            if (nextRow < 0 || nextRow >= rows) continue;
            if (nextCol < 0 || nextCol >= cols) continue;
            if (!added[nextRow * cols + nextCol]) continue;   // not yet allowed
            sets.unite(id, nextRow * cols + nextCol);
        }
        if (sets.find(0) == sets.find((rows - 1) * cols + (cols - 1)))
            return value;      // the value just added is the bottleneck
    }
    return -1;
}
```

---

## 3. The assigned variants, one by one

### 3.1 LC 1368 — Minimum Cost to Make at Least One Valid Path in a Grid · 0-1 BFS

Each cell holds an arrow (1 right, 2 left, 3 down, 4 up). You may rotate any cell once at a
cost of 1. Reach the bottom-right corner from the top-left following arrows.

**Model it.** Cell = node. From each cell there are four outgoing edges. The edge in the
direction the arrow already points costs **0**. The other three cost **1**. That is a {0,1}
weight set, so 0-1 BFS.

**Trap.** Do not "rotate the grid" or simulate rotations. The cost is per-cell-changed, and a
cell you leave by its own arrow is free. Model the *edge*, not the rotation count.

Full solve, dry run and edge cases in §5.2.

### 3.2 LC 2290 — Minimum Obstacle Removal to Reach Corner · 0-1 BFS

Grid of 0 (empty) and 1 (obstacle). Removing an obstacle costs 1. Walk corner to corner with
minimum removals.

**Model it.** Entering a cell costs `grid[nextRow][nextCol]`, which is already 0 or 1. Nothing
else changes.

```java
class Solution {
    public int minimumObstacles(int[][] grid) {
        final int rows = grid.length, cols = grid[0].length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        // removals[r][c] = fewest obstacles removed to stand on (r,c).
        int[][] removals = new int[rows][cols];
        for (int[] r : removals) Arrays.fill(r, Integer.MAX_VALUE);
        ArrayDeque<int[]> frontier = new ArrayDeque<>();

        removals[0][0] = grid[0][0];   // the start cell may itself be an obstacle
        frontier.addLast(new int[]{0, 0});

        while (!frontier.isEmpty()) {
            int[] cur = frontier.pollFirst();
            int row = cur[0], col = cur[1];
            int here = removals[row][col];

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                int stepCost = grid[nextRow][nextCol];      // 0 or 1, already
                if (here + stepCost >= removals[nextRow][nextCol]) continue;
                removals[nextRow][nextCol] = here + stepCost;

                if (stepCost == 0) frontier.addFirst(new int[]{nextRow, nextCol});
                else               frontier.addLast(new int[]{nextRow, nextCol});
            }
        }
        return removals[rows - 1][cols - 1];
    }
}
```

**Edge cases.** `grid[0][0] == 1` costs 1 to stand on. A 1x1 grid answers `grid[0][0]`. The
answer is never -1, because every obstacle can be removed.

### 3.3 LC 3286 — Find a Safe Walk Through a Grid · 0-1 BFS on health

Grid of 0/1 where 1 drains 1 health. You start with `health` and must arrive with health >= 1.

**Reduce it.** "Can I arrive alive?" is "is the minimum health lost to reach the corner strictly
less than `health`?". Minimum health lost is exactly the 2290 computation. So this is 2290 plus
one comparison.

**Trap.** The condition is `health - lost >= 1`, i.e. `lost < health`. Writing `lost <= health`
lets you finish at 0 health, which the statement forbids.

```java
class Solution {
    public boolean findSafeWalk(List<List<Integer>> grid, int health) {
        final int rows = grid.size(), cols = grid.get(0).size();
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        int[][] healthLost = new int[rows][cols];
        for (int[] r : healthLost) Arrays.fill(r, Integer.MAX_VALUE);
        ArrayDeque<int[]> frontier = new ArrayDeque<>();

        healthLost[0][0] = grid.get(0).get(0);
        frontier.addLast(new int[]{0, 0});

        while (!frontier.isEmpty()) {
            int[] cur = frontier.pollFirst();
            int row = cur[0], col = cur[1];
            int here = healthLost[row][col];

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                int stepCost = grid.get(nextRow).get(nextCol);
                if (here + stepCost >= healthLost[nextRow][nextCol]) continue;
                healthLost[nextRow][nextCol] = here + stepCost;

                if (stepCost == 0) frontier.addFirst(new int[]{nextRow, nextCol});
                else               frontier.addLast(new int[]{nextRow, nextCol});
            }
        }
        // Must finish with at least 1 health, so lost must be strictly less.
        return healthLost[rows - 1][cols - 1] < health;
    }
}
```

### 3.4 LC 2577 — Minimum Time to Visit a Cell in a Grid · Dijkstra with a parity wait

`grid[r][c]` is the earliest second at which you may **stand on** that cell. Each move takes 1
second. You start at (0,0) at second 0. You may move back and forth to burn time.

**Step 1 — the impossibility check.** Your first move happens at second 1. So you must be able
to step onto (0,1) or (1,0) at second 1. If `grid[0][1] > 1` **and** `grid[1][0] > 1`, you can
never take a first step, so return -1. There is no other -1 case, because once you can move at
all you can always wait.

**Step 2 — derive the wait.** Suppose you stand on cell `u` at second `t` and want to enter
neighbour `v`. Walking straight there gives arrival `t + 1`.

- If `t + 1 >= grid[v]`, the cell is already open. Arrival is `t + 1`.
- If `t + 1 < grid[v]`, you must burn time first. The only way to burn time is to step off `u`
  and back, which takes **2 seconds**. So every waiting option costs an even number of seconds.
  Arrival is therefore `t + 1 + 2k` for some `k >= 0`.

You want the smallest such arrival that is `>= grid[v]`. Let `gap = grid[v] - (t + 1)`, which is
positive here.

- If `gap` is even, `k = gap / 2` lands exactly on `grid[v]`. Arrival = `grid[v]`.
- If `gap` is odd, `grid[v]` has the wrong parity and is unreachable. The next reachable second
  is `grid[v] + 1`. Arrival = `grid[v] + 1`.

Both cases collapse to one line: `arrival = grid[v] + (gap % 2)`.

*Why the parity is fixed at all:* every move changes `row + col` by exactly 1, so a cell at
`(r, c)` can only ever be occupied at seconds whose parity equals `(r + c) % 2`. The `+ (gap %
2)` is that invariant showing up in the arithmetic.

**Step 3 — Dijkstra.** The relax value is not monotone in a plain sum, but it *is* non-decreasing
along a path (arrival only grows), so "popped is final" holds and Dijkstra applies.

```java
class Solution {
    public int minimumTime(int[][] grid) {
        final int rows = grid.length, cols = grid[0].length;
        // The very first move lands at second 1. If neither neighbour of the
        // start is open by then, no move is ever possible.
        if (grid[0][1] > 1 && grid[1][0] > 1) return -1;

        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        int[][] earliest = new int[rows][cols];
        for (int[] r : earliest) Arrays.fill(r, Integer.MAX_VALUE);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

        earliest[0][0] = 0;
        heap.add(new int[]{0, 0, 0});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int time = top[0], row = top[1], col = top[2];
            if (time > earliest[row][col]) continue;                 // stale
            if (row == rows - 1 && col == cols - 1) return time;

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                int arrival = time + 1;
                if (arrival < grid[nextRow][nextCol]) {
                    // Waiting costs 2 seconds per bounce, so parity is fixed.
                    int gap = grid[nextRow][nextCol] - arrival;
                    arrival = grid[nextRow][nextCol] + (gap % 2);
                }
                if (arrival >= earliest[nextRow][nextCol]) continue;
                earliest[nextRow][nextCol] = arrival;
                heap.add(new int[]{arrival, nextRow, nextCol});
            }
        }
        return -1;
    }
}
```

**Edge cases to say out loud.**
- `grid[0][1] > 1 && grid[1][0] > 1` -> -1. This is the only -1.
- A 1x2 or 2x1 grid: the check above still reads `grid[0][1]` or `grid[1][0]` safely only if you
  guard it. In the LeetCode constraints both dimensions are >= 2, so state the assumption.
- Large `grid` values (up to 1e5) are fine in `int`, but the arrival can exceed the max grid
  value by 1, so do not clamp.
- The start cell's own value is guaranteed 0; if it were not, the answer would be -1 whenever it
  is positive, because you arrive there at second 0.

### 3.5 LC 3341 — Find Minimum Time to Reach Last Room I · Dijkstra with a departure floor

`moveTime[r][c]` is the earliest second you may **start moving into** that room. Each move takes
exactly 1 second.

**The relax rule.** If you are at `u` at second `t`, you may only begin the move into `v` at
`max(t, moveTime[v])`, and the move itself takes 1 second. So

```
arrival(v) = max(arrival(u), moveTime[v]) + 1
```

Compare with 2577. Here waiting is **free and unrestricted** (you sit in the room), so there is
no parity term. In 2577 waiting cost 2 seconds a bounce, which is where the parity came from.
Getting these two apart is the whole point of putting them next to each other.

```java
class Solution {
    public int minTimeToReach(int[][] moveTime) {
        final int rows = moveTime.length, cols = moveTime[0].length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        int[][] earliest = new int[rows][cols];
        for (int[] r : earliest) Arrays.fill(r, Integer.MAX_VALUE);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

        earliest[0][0] = 0;
        heap.add(new int[]{0, 0, 0});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int time = top[0], row = top[1], col = top[2];
            if (time > earliest[row][col]) continue;
            if (row == rows - 1 && col == cols - 1) return time;

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                // Wait in the current room until the door opens, then walk 1s.
                int arrival = Math.max(time, moveTime[nextRow][nextCol]) + 1;
                if (arrival >= earliest[nextRow][nextCol]) continue;
                earliest[nextRow][nextCol] = arrival;
                heap.add(new int[]{arrival, nextRow, nextCol});
            }
        }
        return -1;
    }
}
```

**The follow-up the interviewer will ask (LC 3342).** Moves now alternate: the 1st move takes 1
second, the 2nd takes 2, the 3rd takes 1, and so on. The number of moves used to reach `(r, c)`
always has parity `(r + c) % 2`, no matter which path you took. So the cost of entering `(r, c)`
is fixed:

```java
// Entering (row, col) is move number k with k ≡ (row+col) (mod 2).
// Odd move -> 1 second, even move -> 2 seconds.
int stepCost = ((row + col) % 2 == 1) ? 1 : 2;
```

Nothing else in the code changes. Never track a move counter as part of the state — the parity
argument makes it redundant, and adding it doubles the state space for nothing.

### 3.6 LC 778 — Swim in Rising Water · minimax, all three tools

Minimise the maximum cell value on a path from (0,0) to (n-1,n-1). This is the canonical
minimax problem. All three tools, the complexity comparison and the dry run are in §5.1.

### 3.7 LC 1631 — Path With Minimum Effort · minimax on edge weights

Effort of a path = the maximum absolute height difference between two consecutive cells.
Minimise it.

**The one difference from 778.** The value lives on the **edge**, not the cell. So the relax key
is `max(worstSoFar, abs(heights[row][col] - heights[nextRow][nextCol]))`, and the start's key is
0, not `heights[0][0]`.

```java
class Solution {
    public int minimumEffortPath(int[][] heights) {
        final int rows = heights.length, cols = heights[0].length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        // effort[r][c] = smallest possible "largest single climb" to reach (r,c).
        int[][] effort = new int[rows][cols];
        for (int[] r : effort) Arrays.fill(r, Integer.MAX_VALUE);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

        effort[0][0] = 0;               // standing still costs no climb
        heap.add(new int[]{0, 0, 0});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int worstClimb = top[0], row = top[1], col = top[2];
            if (worstClimb > effort[row][col]) continue;
            if (row == rows - 1 && col == cols - 1) return worstClimb;

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                int climb = Math.abs(heights[row][col] - heights[nextRow][nextCol]);
                int candidate = Math.max(worstClimb, climb);       // bottleneck, not sum
                if (candidate >= effort[nextRow][nextCol]) continue;
                effort[nextRow][nextCol] = candidate;
                heap.add(new int[]{candidate, nextRow, nextCol});
            }
        }
        return 0;                       // 1x1 grid
    }
}
```

**Edge cases.** A 1x1 grid answers 0. A flat grid answers 0. Heights up to 1e6 keep the effort
inside `int`. The binary-search alternative searches `[0, 1e6]` and runs a BFS per step, which
is 20 BFS passes — perfectly acceptable and easier to argue.

### 3.8 LC 1102 — Path With Maximum Minimum Value · maximin, max-heap

Maximise the minimum cell value on a path from (0,0) to (n-1,m-1).

**The mirror.** Flip three things and nothing else: the heap becomes a **max**-heap, the relax
key becomes a `min`, and the "better" test flips to `<=`.

```java
class Solution {
    public int maximumMinimumPath(int[][] grid) {
        final int rows = grid.length, cols = grid[0].length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        // bestFloor[r][c] = largest achievable minimum value on a path to (r,c).
        int[][] bestFloor = new int[rows][cols];
        for (int[] r : bestFloor) Arrays.fill(r, -1);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));   // MAX-heap by floor

        bestFloor[0][0] = grid[0][0];
        heap.add(new int[]{grid[0][0], 0, 0});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int floorSoFar = top[0], row = top[1], col = top[2];
            if (floorSoFar < bestFloor[row][col]) continue;
            if (row == rows - 1 && col == cols - 1) return floorSoFar;

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                // The key is a MIN because the path's score is its weakest cell.
                int candidate = Math.min(floorSoFar, grid[nextRow][nextCol]);
                if (candidate <= bestFloor[nextRow][nextCol]) continue;
                bestFloor[nextRow][nextCol] = candidate;
                heap.add(new int[]{candidate, nextRow, nextCol});
            }
        }
        return -1;
    }
}
```

**Why "popped is final" still holds.** Extending a path can only *lower* the minimum, since
`min(x, y) <= x`. So the largest key on a max-heap can never be improved later. Same proof
shape as minimax, mirrored.

### 3.9 LC 2812 — Find the Safest Path in a Grid · multi-source BFS, then maximin

`grid` is n x n with 1 marking a thief. The safeness of a cell is its Manhattan distance to the
nearest thief. The safeness of a path is the minimum safeness on it. Maximise it.

**Two phases, in this order.**

1. **Multi-source BFS from every thief** produces the safeness grid in one O(n²) pass. Doing a
   separate BFS per thief is the brute force — name it (O(thieves · n²)) and reject it.
2. **Maximin on that derived grid** — identical to 1102.

**Trap.** People try to run one search that computes safeness lazily while pathing. You cannot:
the safeness of a cell depends on thieves that may be nowhere near your current path, so it must
be fully precomputed. Two clean phases beat one clever one.

```java
class Solution {
    public int maximumSafenessFactor(List<List<Integer>> grid) {
        final int size = grid.size();
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        // Phase 1: multi-source BFS from all thieves at once.
        int[][] safeness = new int[size][size];
        for (int[] r : safeness) Arrays.fill(r, -1);
        ArrayDeque<int[]> frontier = new ArrayDeque<>();
        for (int row = 0; row < size; ++row)
            for (int col = 0; col < size; ++col)
                if (grid.get(row).get(col) == 1) {
                    safeness[row][col] = 0;
                    frontier.add(new int[]{row, col});
                }
        if (frontier.isEmpty()) return 2 * (size - 1);      // no thieves at all
        if (safeness[0][0] == 0 || safeness[size-1][size-1] == 0) return 0;

        while (!frontier.isEmpty()) {
            int[] cur = frontier.poll();
            int row = cur[0], col = cur[1];
            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= size) continue;
                if (nextCol < 0 || nextCol >= size) continue;
                if (safeness[nextRow][nextCol] != -1) continue;
                safeness[nextRow][nextCol] = safeness[row][col] + 1;
                frontier.add(new int[]{nextRow, nextCol});
            }
        }

        // Phase 2: maximin over the derived grid (same code as LC 1102).
        int[][] bestFloor = new int[size][size];
        for (int[] r : bestFloor) Arrays.fill(r, -1);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));   // MAX-heap
        bestFloor[0][0] = safeness[0][0];
        heap.add(new int[]{safeness[0][0], 0, 0});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int floorSoFar = top[0], row = top[1], col = top[2];
            if (floorSoFar < bestFloor[row][col]) continue;
            if (row == size - 1 && col == size - 1) return floorSoFar;

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= size) continue;
                if (nextCol < 0 || nextCol >= size) continue;
                int candidate = Math.min(floorSoFar, safeness[nextRow][nextCol]);
                if (candidate <= bestFloor[nextRow][nextCol]) continue;
                bestFloor[nextRow][nextCol] = candidate;
                heap.add(new int[]{candidate, nextRow, nextCol});
            }
        }
        return 0;
    }
}
```

**Edge cases.** A thief on the start or the end cell forces 0. No thieves at all means every
cell is infinitely safe — LeetCode guarantees at least one thief, so say the assumption out loud
and guard it anyway. A grid that is all thieves answers 0.

### 3.10 LC 1970 — Last Day Where You Can Cross · binary search + BFS, or reverse-time DSU

The grid starts as all land. `cells[i]` (1-indexed by day) turns to water on day `i`. Find the
last day on which you can walk from the top row to the bottom row over land.

**Tool A — binary search on the day.** `canCross(day)` floods the first `day` cells and runs a
BFS from every land cell in row 0. Monotone: more days means more water, and water never
un-floods, so once crossing fails it fails forever. O(rows · cols · log(rows · cols)).

```java
class Solution {
    public int latestDayToCross(int row, int col, int[][] cells) {
        // Invariant: canCross(low) is true, canCross(high + 1) is false.
        int low = 0, high = row * col;
        while (low < high) {
            int middle = low + (high - low + 1) / 2;      // bias UP for last-true
            if (canCross(row, col, cells, middle)) low = middle;
            else                                   high = middle - 1;
        }
        return low;
    }

    private boolean canCross(int row, int col, int[][] cells, int day) {
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        boolean[][] isLand = new boolean[row][col];
        for (boolean[] r : isLand) Arrays.fill(r, true);
        for (int i = 0; i < day; ++i)
            isLand[cells[i][0] - 1][cells[i][1] - 1] = false;   // 1-indexed input

        ArrayDeque<int[]> frontier = new ArrayDeque<>();
        boolean[][] seen = new boolean[row][col];
        for (int c = 0; c < col; ++c)
            if (isLand[0][c]) { seen[0][c] = true; frontier.add(new int[]{0, c}); }

        while (!frontier.isEmpty()) {
            int[] cur = frontier.poll();
            int r = cur[0], c = cur[1];
            if (r == row - 1) return true;
            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = r + rowStep[dir], nextCol = c + colStep[dir];
                if (nextRow < 0 || nextRow >= row) continue;
                if (nextCol < 0 || nextCol >= col) continue;
                if (seen[nextRow][nextCol] || !isLand[nextRow][nextCol]) continue;
                seen[nextRow][nextCol] = true;
                frontier.add(new int[]{nextRow, nextCol});
            }
        }
        return false;
    }
}
```

**Tool B — reverse time with DSU.** DSU can add but never delete, so walk the timeline
backwards. Start with everything flooded and add land back in reverse day order. Add two virtual
nodes: a top node joined to every land cell in row 0, and a bottom node joined to every land
cell in the last row. The first moment top and bottom connect, you have the answer.

**The index arithmetic, carefully.** After adding `cells[i..end]` back as land, the land set is
exactly the cells whose flood day is `i+1 .. row*col`. That set is the land that exists at the
end of day `i`. So the answer is that `i`. Iterating `i` downward adds land, which only helps,
so the **first** `i` (largest) that connects is the answer.

```java
class Solution {
    public int latestDayToCross(int row, int col, int[][] cells) {
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};
        // identify(r, c) = r * col + c

        final int topNode = row * col, bottomNode = row * col + 1;
        DisjointSet sets = new DisjointSet(row * col + 2);
        boolean[] isLand = new boolean[row * col];

        for (int i = row * col - 1; i >= 0; --i) {
            int r = cells[i][0] - 1, c = cells[i][1] - 1;
            isLand[r * col + c] = true;
            if (r == 0)       sets.unite(r * col + c, topNode);
            if (r == row - 1) sets.unite(r * col + c, bottomNode);

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = r + rowStep[dir], nextCol = c + colStep[dir];
                if (nextRow < 0 || nextRow >= row) continue;
                if (nextCol < 0 || nextCol >= col) continue;
                if (!isLand[nextRow * col + nextCol]) continue;
                sets.unite(r * col + c, nextRow * col + nextCol);
            }
            // Land now = cells[i..end], which is the land at the end of day i.
            if (sets.find(topNode) == sets.find(bottomNode)) return i;
        }
        return 0;
    }
}
```

**Compare them.**

| | Binary search + BFS | Reverse-time DSU |
|---|---|---|
| Time | O(rows·cols·log(rows·cols)) | O(rows·cols·α) |
| Lines of code | ~30, all familiar | ~25, needs DSU + 2 virtual nodes |
| Reasoning risk | the `+1` bias for "last true" | the off-by-one in "day i = cells[i..end]" |
| Generalises to | any monotone predicate | only insertion-shaped timelines |
| What I would say | "start here, it is obviously correct" | "and here is the linear one" |

Lead with binary search. Offer the DSU version as the optimisation. That order shows you know
both and picked deliberately.

### 3.11 LC 2503 — Maximum Number of Points From Grid Queries · offline expansion

For each query `q`, start at (0,0) and move to any 4-neighbour whose value is **strictly less**
than `q`. Count reachable cells. Answer every query.

**Key observation.** The reachable set only **grows** as `q` grows. So sort the queries
ascending and keep one growing frontier across all of them. Nothing is ever undone.

**Tool A — sort queries + min-heap expansion.** Seed a min-heap with (0,0). For each query in
increasing order, keep popping while the top's value is `< q`, counting it and pushing its
unvisited neighbours. The count carries over to the next query.

```java
class Solution {
    public int[] maxPoints(int[][] grid, int[] queries) {
        final int rows = grid.length, cols = grid[0].length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        // Sort query INDICES so the answers go back in the original order.
        Integer[] order = new Integer[queries.length];
        for (int i = 0; i < order.length; ++i) order[i] = i;
        Arrays.sort(order, (left, right) -> Integer.compare(queries[left], queries[right]));

        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));   // min-heap by cell value
        boolean[][] seen = new boolean[rows][cols];
        heap.add(new int[]{grid[0][0], 0, 0});
        seen[0][0] = true;

        int[] answer = new int[queries.length];
        int reachable = 0;                                  // carries across queries

        for (int index : order) {
            int limit = queries[index];
            while (!heap.isEmpty() && heap.peek()[0] < limit) {
                int[] top = heap.poll();
                int row = top[1], col = top[2];
                ++reachable;
                for (int dir = 0; dir < 4; ++dir) {
                    int nextRow = row + rowStep[dir];
                    int nextCol = col + colStep[dir];
                    if (nextRow < 0 || nextRow >= rows) continue;
                    if (nextCol < 0 || nextCol >= cols) continue;
                    if (seen[nextRow][nextCol]) continue;
                    seen[nextRow][nextCol] = true;
                    heap.add(new int[]{grid[nextRow][nextCol], nextRow, nextCol});
                }
            }
            answer[index] = reachable;
        }
        return answer;
    }
}
```

**Tool B — DSU on sorted cells.** Sort cells ascending by value and queries ascending. Sweep:
for each query, union every cell with value `< q` to its already-added neighbours, then answer
`sets.sizeOf(cell 0)` — but only if `grid[0][0] < q`, otherwise 0. Same complexity class,
one more special case to remember.

**Traps.** Strictly less, not `<=`. If `grid[0][0] >= q` the answer is 0 even though (0,0)
exists. The answers must be returned in the original query order, so sort indices, not values.

### 3.12 LC 3243 — Shortest Distance After Road Addition Queries I · re-BFS per query

Nodes 0..n-1 with roads `i -> i+1`. Each query adds a directed road `u -> v`. After each query,
report the shortest path from 0 to n-1.

**Read the constraints first.** `n <= 500` and `queries.length <= 500`. A fresh BFS per query is
O(q · (n + q)) which is about 500 · 1000 = 5·10^5 edge visits. That is nothing. Write the
obvious thing.

```java
class Solution {
    public int[] shortestDistanceAfterQueries(int n, int[][] queries) {
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i < n; ++i) next.add(new ArrayList<>());
        for (int node = 0; node + 1 < n; ++node) next.get(node).add(node + 1);

        int[] answer = new int[queries.length];
        int k = 0;
        for (int[] road : queries) {
            next.get(road[0]).add(road[1]);
            answer[k++] = bfs(n, next);          // n, q <= 500, so this is fine
        }
        return answer;
    }

    private int bfs(int n, List<List<Integer>> next) {
        int[] distance = new int[n];
        Arrays.fill(distance, -1);
        ArrayDeque<Integer> frontier = new ArrayDeque<>();
        distance[0] = 0;
        frontier.add(0);
        while (!frontier.isEmpty()) {
            int node = frontier.poll();
            for (int neighbour : next.get(node))
                if (distance[neighbour] == -1) {
                    distance[neighbour] = distance[node] + 1;
                    frontier.add(neighbour);
                }
        }
        return distance[n - 1];
    }
}
```

**The incremental trick, for when the interviewer raises the limits (LC 3244).** In the II
version the added roads never cross each other, so each new road `u -> v` lets you *collapse*
the whole open interval `(u, v)` — every node strictly between them becomes a pass-through. Keep
a "next real node" pointer per node and shrink it like DSU path compression, subtracting the
skipped length from a running answer. Each node collapses at most once, so the whole run is
O(n + q).

If the interviewer raises the limits but the roads *can* cross, the collapse is invalid. Say
that, then fall back to relaxing only from `u` after each insertion: run a BFS seeded at `u`
with `distance[u]` already known, which only touches nodes whose distance actually improves.

### 3.13 LC 2045 — Second Minimum Time to Reach Destination · dist1/dist2 BFS + light waiting

Undirected unweighted graph. Every edge takes `time`. Every node has a traffic light that is
green for `change` ms then red for `change` ms, starting green at 0. You may only *leave* a node
during green. Find the **strictly** second minimum total time from 1 to n.

Full derivation of the waiting formula, code and dry run in §5.3.

### 3.14 LC 909 — Snakes and Ladders · unit BFS on an implicit board (mentioned for the shape)

Board of n² squares in boustrophedon order. From square `s` you may move to `s+1 .. s+6`, then
follow a snake or ladder if one starts there. Minimum number of dice throws.

**Why it belongs here.** Every move costs 1, so it is plain BFS. The only work is the *mapping*
from square number to `(row, col)`:

```java
// Square numbers run bottom-left to top, snaking left-right on alternate rows.
// Returns {row, col}.
static int[] squareToCell(int square, int size) {
    int stepsFromBottom = (square - 1) / size;
    int offsetInRow      = (square - 1) % size;
    int row = size - 1 - stepsFromBottom;
    int col = (stepsFromBottom % 2 == 0) ? offsetInRow : size - 1 - offsetInRow;
    return new int[]{row, col};
}
```

**Trap.** A ladder destination is *not* re-followed. You take at most one jump per throw. And
visited must be marked on the **destination after the jump**, not on the intermediate square.

---

## 4. The follow-up ladder

Interviewers rarely stop at "return the distance". This is the order they climb. Each rung is a
small edit to the rung below it.

### Rung 0 — return the distance

Plain BFS. Done above.

### Rung 1 — print the path, not just its length

Record where each node was first reached, then walk backwards from the target.

```java
// parent[node] = the node we came from when node was first discovered.
static List<Integer> reconstructPath(int[] parent, int source, int target) {
    List<Integer> path = new ArrayList<>();
    for (int node = target; node != -1; node = parent[node]) {
        path.add(node);
        if (node == source) break;
    }
    Collections.reverse(path);
    if (path.isEmpty() || path.get(0) != source) return new ArrayList<>();   // unreachable
    return path;
}
```

**Why the first-discovery parent is safe.** BFS discovers a node exactly once, at its true
shortest distance, so the parent recorded at that moment lies on *some* shortest path. Any
shortest path is an acceptable answer unless the question asks for a specific tie-break.

### Rung 2 — count how many shortest paths exist

Add a `ways[]` array. When you find a strictly better distance, the count **resets**. When you
find an equal distance, the count **accumulates**.

```java
static final int MODULUS = 1_000_000_007;

static int countShortestPaths(List<List<Integer>> neighbours, int source, int target) {
    final int nodeCount = neighbours.size();
    int[] distance = new int[nodeCount], ways = new int[nodeCount];
    Arrays.fill(distance, -1);
    ArrayDeque<Integer> frontier = new ArrayDeque<>();

    distance[source] = 0;
    ways[source] = 1;
    frontier.add(source);

    while (!frontier.isEmpty()) {
        int node = frontier.poll();
        for (int neighbour : neighbours.get(node)) {
            if (distance[neighbour] == -1) {
                distance[neighbour] = distance[node] + 1;
                ways[neighbour] = ways[node];                 // first route found
                frontier.add(neighbour);
            } else if (distance[neighbour] == distance[node] + 1) {
                // Another equally short route into the same node.
                ways[neighbour] = (ways[neighbour] + ways[node]) % MODULUS;
            }
        }
    }
    return ways[target];
}
```

**The invariant that makes this work.** BFS finalises nodes in non-decreasing distance order, so
when you process `node`, `ways[node]` is already complete — no later node can contribute to it.
On a weighted graph this ordering comes from Dijkstra's pop order instead (LC 1976), and you
must accumulate at **pop** time, not push time.

### Rung 3 — the second shortest

Keep two distances per node instead of one: `best[node]` and `secondBest[node]`. A candidate
distance updates `best` if it is smaller, else updates `secondBest` if it is strictly larger than
`best` and smaller than the current `secondBest`. Each node is pushed at most twice, so the cost
is still linear. That is exactly LC 2045 (§5.3).

**The one thing to argue.** On an unweighted connected graph with at least one edge, the second
distinct path length is always `best + 1` or `best + 2` — never more. If some path with `best+1`
edges exists, that is it. Otherwise walk one edge out and back, which adds exactly 2.

### Rung 4 — shortest path if you may break one wall

The move set did not change. The *state* did. Make the state `(row, col, breaksUsed)` and run the
same BFS on the expanded graph.

```java
// Shortest corner-to-corner path allowed to remove up to `budget` obstacles.
// This is LC 1293 with budget = 1 being the classic "break one wall".
static int shortestWithBreaks(int[][] grid, int budget) {
    final int rows = grid.length, cols = grid[0].length;
    final int[] rowStep = {1, -1, 0, 0};
    final int[] colStep = {0, 0, 1, -1};

    // seen[r][c][used] because arriving with fewer breaks used is a DIFFERENT,
    // strictly better state that must not be blocked by the richer one.
    boolean[][][] seen = new boolean[rows][cols][budget + 1];

    ArrayDeque<int[]> frontier = new ArrayDeque<>();
    seen[0][0][0] = true;
    frontier.add(new int[]{0, 0, 0});
    int steps = 0;

    while (!frontier.isEmpty()) {
        int levelSize = frontier.size();
        while (levelSize-- > 0) {
            int[] cur = frontier.poll();
            int row = cur[0], col = cur[1], used = cur[2];
            if (row == rows - 1 && col == cols - 1) return steps;

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                int nextUsed = used + grid[nextRow][nextCol];   // 1 if a wall
                if (nextUsed > budget) continue;
                if (seen[nextRow][nextCol][nextUsed]) continue;
                seen[nextRow][nextCol][nextUsed] = true;
                frontier.add(new int[]{nextRow, nextCol, nextUsed});
            }
        }
        ++steps;
    }
    return -1;
}
```

**The mistake to avoid.** A 2-D `seen` grid. Reaching a cell having used 0 breaks is strictly
better than reaching it having used 1, and a 2-D visited array throws that away. The visited set
must be as wide as the state.

### Rung 5 — shortest path that must visit a set of nodes

Now the state carries *which* required nodes you have collected: `(node, visitedMask)`. That is a
different family — it is BFS over `V · 2^k` states and only tractable for `k <= ~15`. Full
treatment in **file 10 (state-space search)**, anchored on LC 847 and LC 864.

The one-liner to say: *"the move set is still unit cost, so it is still BFS. The graph got wider,
not deeper — V times 2 to the k states."*

### Rung 6 — obstacles that move over time

Two shapes, and you must tell them apart.

- **Obstacles on a known period `p`.** State becomes `(row, col, time mod p)`. The state space is
  `V · p`, and BFS still works because every move still costs 1 second. Waiting in place is an
  extra edge from `(r, c, t)` to `(r, c, t+1)`.
- **A hazard spreading at the same speed as you (fire, flood, thieves).** Precompute the hazard's
  arrival time at every cell with a **multi-source BFS**, then either (a) run your own BFS
  refusing any cell where `yourArrival >= hazardArrival`, or (b) binary search on how long you
  can wait at the start before leaving. That is LC 2258, and it is 2812's two-phase shape again:
  *derive a grid first, then path over it*.

The transfer to remember: a hazard grid is never computed lazily inside the pathing search. It is
always its own multi-source BFS pass, done first.

---

## 5. Three worked examples

### 5.1 Waiting for the flood to clear · LC 778 — Swim in Rising Water

**The problem (as an interviewer would say it)**
You have a square map of a valley. Each cell has an elevation. Rain starts at time 0 and the
water level rises by one unit every second. At time `t` the water level is `t`, and you may stand
on a cell only if its elevation is at most `t`. You swim between edge-adjacent cells instantly,
so travel takes no time at all. Starting at the top-left cell, what is the earliest second at
which you can be standing on the bottom-right cell?

**Input / Output**
- Input: `grid`, an n x n matrix holding a permutation of `0 .. n²-1`
- Output: the earliest time you can reach `(n-1, n-1)`
- Constraints: `1 <= n <= 50`, values are distinct and cover `0 .. n²-1`

**Example**
```
Input:  grid = [[0,2],[1,3]]
Output: 3
Why:    every route into (1,1) must step on the cell with elevation 3,
        so you cannot arrive before second 3.
```

**How to recognise it (under 2 minutes)**
- "travel is instant, only the level matters" -> the answer is a **cell value**, not a sum.
- "earliest time you can stand there" -> the time equals the highest cell you had to cross.
- So the objective is: over all paths, minimise the maximum cell on the path. That is **minimax**.
- Minimax is monotone in the threshold -> the trio of §1.2 all apply.

**The idea in plain words**
Fix a water level `t`. The cells with elevation at most `t` form a sub-grid you are allowed to
walk on. As `t` grows this allowed set only grows, never shrinks. So there is one crossover level
where the corners first become connected, and that level is the answer.

*Key insight:* the cost of a path is `max` over its cells, not `sum` over its cells. Every tool
below is just a different way to find the crossover.

**Brute force and the repeated work**
Try every level `t` from 0 to n²-1 and run a BFS for each. That is O(n² · n²) = O(n⁴), which for
n = 50 is 6.25 million BFS cell visits per level, 2500 levels — far too much repeated flooding.
Each level redoes all the work of the previous level. Two ways to kill the repetition: stop
scanning levels one at a time (binary search), or stop re-flooding (grow the region once).

#### Tool 1 — binary search on the level + BFS reachability

```java
class Solution {
    public int swimInWater(int[][] grid) {
        final int size = grid.length;

        // Invariant: canReach(high) is true, canReach(low - 1) is false.
        int low = grid[0][0], high = size * size - 1;
        while (low < high) {
            int middle = low + (high - low) / 2;
            if (canReach(grid, middle)) high = middle;
            else                        low = middle + 1;
        }
        return low;
    }

    // Is the bottom-right corner reachable when the water level is `level`?
    private boolean canReach(int[][] grid, int level) {
        final int size = grid.length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        if (grid[0][0] > level) return false;
        boolean[][] seen = new boolean[size][size];
        ArrayDeque<int[]> frontier = new ArrayDeque<>();
        seen[0][0] = true;
        frontier.add(new int[]{0, 0});
        while (!frontier.isEmpty()) {
            int[] cur = frontier.poll();
            int row = cur[0], col = cur[1];
            if (row == size - 1 && col == size - 1) return true;
            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= size) continue;
                if (nextCol < 0 || nextCol >= size) continue;
                if (seen[nextRow][nextCol]) continue;
                if (grid[nextRow][nextCol] > level) continue;   // still under water
                seen[nextRow][nextCol] = true;
                frontier.add(new int[]{nextRow, nextCol});
            }
        }
        return false;
    }
}
```

Time O(n² log(n²)) = O(n² log n). Space O(n²).

#### Tool 2 — minimax Dijkstra (the one to write in an interview)

```java
class Solution {
    public int swimInWater(int[][] grid) {
        final int size = grid.length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        // bottleneck[r][c] = smallest achievable "highest cell crossed" to (r,c).
        int[][] bottleneck = new int[size][size];
        for (int[] r : bottleneck) Arrays.fill(r, Integer.MAX_VALUE);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));

        bottleneck[0][0] = grid[0][0];
        heap.add(new int[]{grid[0][0], 0, 0});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int worstSoFar = top[0], row = top[1], col = top[2];
            if (worstSoFar > bottleneck[row][col]) continue;      // stale entry
            if (row == size - 1 && col == size - 1) return worstSoFar;

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= size) continue;
                if (nextCol < 0 || nextCol >= size) continue;

                // MAX, not plus. The path's cost is its highest cell.
                int candidate = Math.max(worstSoFar, grid[nextRow][nextCol]);
                if (candidate >= bottleneck[nextRow][nextCol]) continue;
                bottleneck[nextRow][nextCol] = candidate;
                heap.add(new int[]{candidate, nextRow, nextCol});
            }
        }
        return -1;
    }
}
```

Time O(n² log n). Space O(n²). One pass, and it gives the answer for **every** cell.

#### Tool 3 — sort cells + DSU until the corners connect

```java
class Solution {
    public int swimInWater(int[][] grid) {
        final int size = grid.length;
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};
        // identify(row, col) = row * size + col

        // Values are a permutation of 0..n²-1, so a direct index works instead
        // of a sort: whereIsValue[v] tells us which cell holds elevation v.
        int[] whereIsValue = new int[size * size];
        for (int row = 0; row < size; ++row)
            for (int col = 0; col < size; ++col)
                whereIsValue[grid[row][col]] = row * size + col;

        DisjointSet sets = new DisjointSet(size * size);
        boolean[] aboveWater = new boolean[size * size];

        for (int level = 0; level < size * size; ++level) {
            int id = whereIsValue[level];
            int row = id / size, col = id % size;
            aboveWater[id] = true;
            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= size) continue;
                if (nextCol < 0 || nextCol >= size) continue;
                if (!aboveWater[nextRow * size + nextCol]) continue;
                sets.unite(id, nextRow * size + nextCol);
            }
            if (sets.find(0) == sets.find((size - 1) * size + (size - 1)))
                return level;         // this level just joined the two corners
        }
        return -1;
    }
}
```

Time O(n² α) because the permutation removes the sort. Space O(n²).

#### Comparing the three on this problem

| | Binary search + BFS | Minimax Dijkstra | Sort + DSU |
|---|---|---|---|
| Time | O(n² log n) | O(n² log n) | O(n² α), or O(n² log n) if you must sort |
| Space | O(n²) | O(n²) | O(n²) |
| Passes over the grid | log n | 1 | 1 |
| Gives all-cell answers | no | **yes** | no (connectivity only) |
| Works online (unknown queries later) | yes | yes | **no** |
| Correctness argument | monotone predicate — easiest | "popped is final" with `max(x,y) >= x` | Kruskal / MST cycle property |
| Extra data structure | none | heap | DSU |
| Exploits "values are a permutation" | no | no | **yes**, drops the log |

What to say: *"I will write the Dijkstra variant because it is one pass and it generalises to
1631 and 1102 by changing one operator. If you tell me values are a permutation, DSU is
asymptotically better at O(n² α). Binary search is what I would reach for if I only needed a
yes/no and wanted the simplest proof."*

**Edge cases to say out loud**
- `n == 1` -> the answer is `grid[0][0]`, which is 0 for a permutation.
- The start cell's own elevation counts, so the answer is never below `grid[0][0]`.
- A monotonically increasing grid forces the path through the largest corner value.
- Values are distinct here; if they were not, all three tools still work unchanged.
- The answer is a grid value, so it never exceeds `n² - 1`. No overflow anywhere.

**State-wise dry run (Tool 2, minimax Dijkstra)**
Input: `grid = [[0,2],[1,3]]`, target `(1,1)`

| Step | Popped `(worst,row,col)` | bottleneck grid | Heap after | What happened |
|---|---|---|---|---|
| 1 | — | `[[0,∞],[∞,∞]]` | `(0,0,0)` | Seed the start with its own elevation 0 |
| 2 | `(0,0,0)` | `[[0,2],[1,∞]]` | `(1,1,0) (2,0,1)` | Relaxed both neighbours: `max(0,1)=1`, `max(0,2)=2` |
| 3 | `(1,1,0)` | `[[0,2],[1,3]]` | `(2,0,1) (3,1,1)` | From (1,0) into (1,1): `max(1,3)=3`, recorded |
| 4 | `(2,0,1)` | `[[0,2],[1,3]]` | `(3,1,1)` | From (0,1) into (1,1): `max(2,3)=3`, not better, skipped |
| 5 | `(3,1,1)` | `[[0,2],[1,3]]` | empty | Popped the target, return its key |

Answer: **3**. Step 5 pops the target with key 3, and step 4 shows the alternative route also
peaks at 3, so 3 is genuinely forced.

**Same dry run under Tool 1 (binary search)** — for contrast

| Step | low | high | middle | canReach(middle)? | What happened |
|---|---|---|---|---|---|
| 1 | 0 | 3 | 1 | false — only (0,0),(1,0) are dry | Level 1 is too low, raise `low` to 2 |
| 2 | 2 | 3 | 2 | false — (1,1) has elevation 3 | Still too low, raise `low` to 3 |
| 3 | 3 | 3 | — | loop ends | `low == high`, answer is 3 |

**Same dry run under Tool 3 (DSU)** — for contrast

| Step | level | Cell revealed | Unions performed | Corners joined? |
|---|---|---|---|---|
| 1 | 0 | (0,0) | none (no dry neighbour) | no |
| 2 | 1 | (1,0) | (1,0)–(0,0) | no |
| 3 | 2 | (0,1) | (0,1)–(0,0) | no |
| 4 | 3 | (1,1) | (1,1)–(0,1), (1,1)–(1,0) | **yes**, return 3 |

All three land on 3. That is the point of the trio.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1631 — Path With Minimum Effort**: the value moves from the cell to the edge, so the key
  becomes `max(worst, abs(heightDiff))` and the start key is 0.
- **LC 1102 — Path With Maximum Minimum Value**: mirror it — max-heap, key is a `min`.
- **LC 1631 vs 778 in one sentence**: same algorithm, different place to read the weight from.

### 5.2 Rewiring a conveyor floor · LC 1368 — Minimum Cost to Make at Least One Valid Path

**The problem (as an interviewer would say it)**
A warehouse floor is a grid of conveyor tiles. Each tile pushes a package in exactly one
direction: right, left, down, or up. A package enters at the top-left tile and gets pushed from
tile to tile. You can reprogram any tile to point a different way, and each reprogrammed tile
costs one unit of work. Reprogramming a tile changes it for good, not just for one pass. What is
the least work needed so that a package entering top-left ends up at the bottom-right tile?

**Input / Output**
- Input: `grid`, an m x n matrix where each value is 1 (right), 2 (left), 3 (down), 4 (up)
- Output: the minimum number of tiles you must reprogram
- Constraints: `1 <= m, n <= 100`, values in `1..4`

**Example**
```
Input:  grid = [[1,2],[4,3]]
Output: 1
Why:    (0,0) already points right into (0,1), which is free.
        From (0,1) you need to go down into (1,1), but it points left,
        so that one tile costs 1.
```

**How to recognise it (under 2 minutes)**
- "each tile already points somewhere, changing it costs 1" -> moving with the arrow is free.
- Costs are only 0 or 1 -> **0-1 BFS**, not Dijkstra and not plain BFS.
- The cost sits on the **outgoing move from a cell**, not on the cell you land in.
- "at least one valid path" -> you only need the top-left package to arrive; you are not fixing
  the whole floor.

**The idea in plain words**
Treat each tile as a node with four outgoing edges. The edge in the direction the tile already
points costs 0. The other three cost 1. Now the question is a plain minimum-cost path from
top-left to bottom-right on a graph whose weights are only 0 and 1. That is exactly what a
0-1 BFS solves in linear time.

*Key insight:* do not think about "which tiles to rotate". Think about "what does this move
cost". A move that follows the existing arrow is free; every other move costs 1. The set of
rotated tiles falls out of the path, you never have to track it.

**Brute force and the repeated work**
Try every subset of tiles to reprogram and check whether the path works. That is 4^(m·n) states
and hopeless. A DFS that carries "cost so far" and revisits cells re-explores the same tile at
many different costs. The fix is the standard one: keep the best cost per cell and only continue
when you strictly improve it — which is what turns the exponential search into 0-1 BFS.

**Approach step by step**
1. Number the four directions so that direction index `d` matches grid value `d + 1`.
2. Set `cost[0][0] = 0` and put `(0,0)` in a deque.
3. Pop the front cell. For each of the four directions, compute the neighbour.
4. The step costs 0 if `grid[row][col] == direction + 1`, else 1.
5. If the new total beats `cost[nextRow][nextCol]`, record it. Push front for a 0-step, push back
   for a 1-step.
6. When the deque empties, `cost[m-1][n-1]` is the answer.

**Complexity**
- Time: O(m · n) because each cell enters the deque O(1) times amortised and has 4 edges.
- Space: O(m · n) for the cost grid and the deque.

**Edge cases to say out loud**
- A 1x1 grid -> the start *is* the target, answer 0, and the arrow is irrelevant.
- A single row -> only left/right moves matter; every tile pointing left costs 1.
- All arrows point out of the grid on the border -> those moves are simply skipped as
  out-of-bounds, they do not become free moves to nowhere.
- The answer is at most `m + n - 2`, since a monotone staircase reprograms at most that many
  tiles. State this as a sanity bound.
- A cell can be improved after it has already been popped, which is why the stale check
  (`here + stepCost >= best`) matters and why you must not use a boolean `visited`.

**Java solution**
```java
class Solution {
    public int minCost(int[][] grid) {
        final int rows = grid.length, cols = grid[0].length;
        // Index d corresponds to grid value d + 1:
        // 0 -> right(1), 1 -> left(2), 2 -> down(3), 3 -> up(4).
        final int[] rowStep = {0, 0, 1, -1};
        final int[] colStep = {1, -1, 0, 0};

        // cost[r][c] = fewest tiles reprogrammed to make a package reach (r,c).
        int[][] cost = new int[rows][cols];
        for (int[] r : cost) Arrays.fill(r, Integer.MAX_VALUE);
        ArrayDeque<int[]> frontier = new ArrayDeque<>();

        cost[0][0] = 0;
        frontier.addLast(new int[]{0, 0});

        while (!frontier.isEmpty()) {
            int[] cur = frontier.pollFirst();
            int row = cur[0], col = cur[1];
            int here = cost[row][col];

            for (int dir = 0; dir < 4; ++dir) {
                int nextRow = row + rowStep[dir];
                int nextCol = col + colStep[dir];
                if (nextRow < 0 || nextRow >= rows) continue;
                if (nextCol < 0 || nextCol >= cols) continue;

                // Free if the tile already points this way, otherwise 1.
                int stepCost = (grid[row][col] == dir + 1) ? 0 : 1;
                if (here + stepCost >= cost[nextRow][nextCol]) continue;
                cost[nextRow][nextCol] = here + stepCost;

                // Free steps keep the same distance, so they belong at the front.
                if (stepCost == 0) frontier.addFirst(new int[]{nextRow, nextCol});
                else               frontier.addLast(new int[]{nextRow, nextCol});
            }
        }
        return cost[rows - 1][cols - 1];
    }
}
```

**State-wise dry run**
Input: `grid = [[1,2],[4,3]]` (so (0,0)→right, (0,1)→left, (1,0)→up, (1,1)→down)

| Step | Popped | here | Move tried | stepCost | cost grid | Deque after | What happened |
|---|---|---|---|---|---|---|---|
| 1 | — | — | — | — | `[[0,∞],[∞,∞]]` | `(0,0)` | Seed the start at cost 0 |
| 2 | (0,0) | 0 | right → (0,1) | 0 | `[[0,0],[∞,∞]]` | `(0,1)` | Arrow matches, free, **addFirst** |
| 3 | (0,0) | 0 | left → out | — | unchanged | `(0,1)` | Off the grid, skipped |
| 4 | (0,0) | 0 | down → (1,0) | 1 | `[[0,0],[1,∞]]` | `(0,1) (1,0)` | Against the arrow, cost 1, addLast |
| 5 | (0,0) | 0 | up → out | — | unchanged | `(0,1) (1,0)` | Off the grid, skipped |
| 6 | (0,1) | 0 | left → (0,0) | 0 | unchanged | `(1,0)` | `0+0 >= 0`, not an improvement |
| 7 | (0,1) | 0 | down → (1,1) | 1 | `[[0,0],[1,1]]` | `(1,0) (1,1)` | Against the arrow, cost 1, addLast |
| 8 | (1,0) | 1 | right → (1,1) | 1 | unchanged | `(1,1)` | `1+1=2 >= 1`, worse, skipped |
| 9 | (1,0) | 1 | up → (0,0) | 0 | unchanged | `(1,1)` | `1+0=1 >= 0`, worse, skipped |
| 10 | (1,1) | 1 | all four | — | unchanged | empty | Nothing improves, deque drains |

Answer: **1**. Step 7 set the target to 1 and step 8 shows the other route in costs 2, so 1 is
the minimum. Notice the deque never held more than two distinct cost values (0 then 1) — the
invariant from §2.3 holding in practice.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2290 — Minimum Obstacle Removal to Reach Corner**: the cost moves onto the destination
  cell and is already 0/1, so `stepCost = grid[nextRow][nextCol]`.
- **LC 3286 — Find a Safe Walk Through a Grid**: identical to 2290, then compare the answer
  against `health`.
- **LC 1091 — Shortest Path in Binary Matrix**: all steps cost 1 and there are 8 directions, so
  it drops back to plain BFS.

### 5.3 The second-fastest courier route · LC 2045 — Second Minimum Time to Reach Destination

**The problem (as an interviewer would say it)**
A courier network connects `n` depots with two-way roads. Every road takes exactly the same
number of milliseconds to drive. Every depot has a signal at its exit: it is green for `change`
milliseconds, then red for `change` milliseconds, and it repeats, starting green at time 0. A
courier may only leave a depot while its signal is green; if they arrive during red they must sit
there until it turns green. Waiting does not stop the clock. Find the second smallest total time
in which a courier can get from depot 1 to depot `n`. Second smallest means strictly greater than
the smallest — a different route that takes the same time does not count.

**Input / Output**
- Input: `n`, `edges` (undirected, no duplicates, no self loops), `time`, `change`
- Output: the strictly second minimum arrival time at node `n`
- Constraints: `2 <= n <= 10^4`, `n-1 <= edges.length <= min(2·10^4, n(n-1)/2)`, `1 <= time, change <= 10^3`; the graph is connected

**Example**
```
Input:  n = 5, edges = [[1,2],[1,3],[1,4],[3,4],[4,5]], time = 3, change = 5
Output: 13
Why:    the fastest route 1→4→5 uses 2 roads. The next distinct route length
        is 3 roads (1→3→4→5), and driving 3 roads with one red-light wait
        takes 13 ms.
```

**How to recognise it (under 2 minutes)**
- "every road takes the same time" -> the graph is unweighted, so distance means **edge count**.
- "second minimum, strictly greater" -> keep two distances per node, not one.
- The traffic lights do **not** affect which route is shorter, only how long a fixed route takes.
  Separate the two concerns.
- "you may only leave during green" -> the wait is a function of arrival time, applied per hop.

**The idea in plain words**
Split the problem in half. First find the second smallest number of **roads** needed, using a
BFS that keeps two distances per depot. Then, separately, simulate driving that many roads and
add a wait whenever you land during a red light. The lights are identical at every depot, so the
simulation does not need to know which depots you passed through — only how many hops you drove.

*Key insight:* the light phase depends only on the clock, and every depot's light is on the same
schedule. So the total time is a pure function of the hop count. That is what lets you decouple
the graph search from the timing.

**Deriving the wait formula**
The light at any depot is green on `[0, change)`, red on `[change, 2·change)`, green on
`[2·change, 3·change)`, and so on. So the phase index of a clock reading `arrival` is
`arrival / change`. An **even** phase index is green, an **odd** one is red.

If you arrive at an odd phase you must wait until the start of the next phase, which is
`(arrival / change + 1) * change`. If you arrive at an even phase you leave immediately. Then the
drive itself adds `time`.

```java
// Time to drive `hops` roads, waiting at every red light along the way.
static long driveTime(int hops, int time, int change) {
    long clock = 0;
    for (int hop = 0; hop < hops; ++hop) {
        // An odd phase index means the signal is red right now.
        if ((clock / change) % 2 == 1)
            clock = (clock / change + 1) * change;   // sit until the next green
        clock += time;
    }
    return clock;
}
```

**Why the second-smallest hop count is `best + 1` or `best + 2`**
The graph is connected and has at least one edge. If some route to `n` uses `best + 1` roads,
that is the second distinct length. If none does — which happens whenever the graph forces a
parity, such as a bipartite layering — you can always take the shortest route and then bounce
back and forth on its last road, which adds exactly 2 roads. So the second distinct length is
`best + 1` when a route of that length exists, otherwise `best + 2`. The BFS below discovers
whichever it is without special-casing anything.

**Approach step by step**
1. Build an undirected adjacency list, converting the 1-indexed input to 0-indexed.
2. Keep `best[node]` and `secondBest[node]`, both starting at infinity, with `best[0] = 0`.
3. BFS from node 0 with `(node, hopsUsed)` pairs.
4. For a neighbour, the candidate is `hopsUsed + 1`. If it beats `best[neighbour]`, store it and
   push. Else if it is strictly greater than `best[neighbour]` and beats `secondBest[neighbour]`,
   store that and push.
5. Every node is pushed at most twice, so the traversal stays linear.
6. Feed `secondBest[n-1]` into `driveTime`.

**Complexity**
- Time: O(V + E) because each node is enqueued at most twice and each edge is scanned at most
  four times. The `driveTime` loop runs at most `secondBest` steps, which is O(V).
- Space: O(V + E) for the adjacency list plus two distance arrays.

**Edge cases to say out loud**
- `n == 2` with one road: `best = 1` hop, and there is no 2-hop route, so `secondBest = 3` hops
  by bouncing 1→2→1→2.
- `change` larger than `time`: you can drive several hops inside one green window with no waiting
  at all. The formula handles it because `clock / change` stays 0.
- Arriving exactly at `change`: that is phase index 1, which is **red**. The boundary belongs to
  the red phase. Getting this off by one is the main bug in this problem.
- The answer can exceed a 32-bit int in the worst case (`hops` up to ~2·10^4, each hop up to
  `time + change` ≈ 2000, so ~4·10^7 — it fits, but use `long` and say why you checked).
- You never wait at the **destination**, because the wait happens before departing. So the loop
  applies the wait check `hops` times, once before each drive, never after the last.

**Java solution**
```java
class Solution {
    public int secondMinimum(int n, int[][] edges, int time, int change) {
        List<List<Integer>> neighbours = new ArrayList<>();
        for (int i = 0; i < n; ++i) neighbours.add(new ArrayList<>());
        for (int[] edge : edges) {
            neighbours.get(edge[0] - 1).add(edge[1] - 1);   // input is 1-indexed
            neighbours.get(edge[1] - 1).add(edge[0] - 1);
        }

        // Distances counted in ROADS, not milliseconds.
        final int UNREACHED = Integer.MAX_VALUE;
        int[] best = new int[n], secondBest = new int[n];
        Arrays.fill(best, UNREACHED);
        Arrays.fill(secondBest, UNREACHED);
        ArrayDeque<int[]> frontier = new ArrayDeque<>();                 // {node, roads used}

        best[0] = 0;
        frontier.add(new int[]{0, 0});

        while (!frontier.isEmpty()) {
            int[] cur = frontier.poll();
            int node = cur[0], roads = cur[1];

            for (int neighbour : neighbours.get(node)) {
                int candidate = roads + 1;
                if (candidate < best[neighbour]) {
                    best[neighbour] = candidate;
                    frontier.add(new int[]{neighbour, candidate});
                } else if (candidate > best[neighbour] &&
                           candidate < secondBest[neighbour]) {
                    // Strictly longer than the best, so it is a real runner-up.
                    secondBest[neighbour] = candidate;
                    frontier.add(new int[]{neighbour, candidate});
                }
            }
        }

        // Now turn a road count into a clock reading, waiting at red lights.
        long clock = 0;
        for (int hop = 0; hop < secondBest[n - 1]; ++hop) {
            if ((clock / change) % 2 == 1)
                clock = (clock / change + 1) * change;   // red, wait for green
            clock += time;
        }
        return (int) clock;
    }
}
```

**State-wise dry run — phase 1, the BFS**
Input: `n = 5`, `edges = [[1,2],[1,3],[1,4],[3,4],[4,5]]`. Nodes shown 1-indexed for readability.

| Step | Popped `(node, roads)` | best[1..5] | secondBest[1..5] | Pushed | What happened |
|---|---|---|---|---|---|
| 1 | — | `0 ∞ ∞ ∞ ∞` | `∞ ∞ ∞ ∞ ∞` | (1,0) | Seed node 1 at 0 roads |
| 2 | (1,0) | `0 1 1 1 ∞` | `∞ ∞ ∞ ∞ ∞` | (2,1) (3,1) (4,1) | First reach of 2, 3, 4 |
| 3 | (2,1) | `0 1 1 1 ∞` | `2 ∞ ∞ ∞ ∞` | (1,2) | 2 roads back to node 1 is a runner-up |
| 4 | (3,1) | `0 1 1 1 ∞` | `2 ∞ ∞ 2 ∞` | (4,2) | 1→3→4 gives node 4 a 2-road runner-up |
| 5 | (4,1) | `0 1 1 1 2` | `2 ∞ 2 2 ∞` | (3,2) (5,2) | Node 5 first reached in 2 roads |
| 6 | (1,2) | `0 1 1 1 2` | `2 3 2 2 ∞` | (2,3) | Node 2 gets a 3-road runner-up |
| 7 | (4,2) | `0 1 1 1 2` | `2 3 2 2 **3**` | (5,3) | **Node 5 runner-up = 3 roads** |
| 8 | (3,2) | unchanged | unchanged | — | Both slots of every neighbour already filled |
| 9 | (2,3) | unchanged | unchanged | — | Nothing left to improve |
| 10 | (5,3) | unchanged | unchanged | — | Queue drains |

`secondBest[5] = 3` roads.

**State-wise dry run — phase 2, the clock**
`hops = 3`, `time = 3`, `change = 5`

| Hop | clock before | `clock / change` | phase | clock after wait | clock after drive | What happened |
|---|---|---|---|---|---|---|
| 1 | 0 | 0 | even → green | 0 | 3 | Left immediately, drove 3 ms |
| 2 | 3 | 0 | even → green | 3 | 6 | Still inside the first green window |
| 3 | 6 | 1 | **odd → red** | 10 | 13 | Waited 4 ms for green at 10, then drove |

Answer: **13**. Row 3 is the only wait, and it is what separates 13 from the naive `3 × 3 = 9`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1976 — Number of Ways to Arrive at Destination**: weighted, so Dijkstra, and instead of a
  runner-up distance you accumulate a `ways[]` count at pop time.
- **LC 505 — The Maze II**: keeps one distance per cell but the move is a full roll, so the edge
  weight is the roll length.
- **LC 2477 / 3341**: the "you must wait for a schedule" relax rule, but on weighted edges.

---

## 6. Assigned problems — cue, variant, trap, follow-up

| LC | Cue in the statement | Variant | The trap | Follow-up they will ask |
|---|---|---|---|---|
| **1368** Min Cost Valid Path | "each cell points a direction, changing costs 1" | 0-1 BFS, cost on the **outgoing move** | Trying to enumerate rotations instead of modelling edge cost. A boolean `visited` instead of a cost array | "What if a rotation cost varied per cell?" → Dijkstra, same shape |
| **2290** Min Obstacle Removal | "removing an obstacle costs 1" | 0-1 BFS, cost on the **destination cell** | Forgetting `grid[0][0]` may itself be an obstacle | "Now you may remove at most k" → state BFS on `(r,c,used)`, LC 1293 |
| **3286** Safe Walk With Health | "each unsafe cell drains 1 health, finish with ≥ 1" | 0-1 BFS = 2290 plus one comparison | Writing `lost <= health`; you must finish **above** 0 | "Return the actual path" → `parent[]` on the 0-1 BFS |
| **2577** Min Time to Visit a Cell | "cell opens at time t, you may move back and forth" | Dijkstra with a **parity** wait | Missing the `-1` case (`grid[0][1] > 1 && grid[1][0] > 1`). Forgetting waiting costs **2** per bounce, not 1 | "What if waiting in place were free?" → collapses to 3341's `max(t, open)+1` |
| **3341** Min Time to Reach Last Room I | "you may only start moving at moveTime" | Dijkstra, relax `max(arrive, moveTime) + 1` | Adding a parity term that does not belong — waiting here is free | LC 3342: alternating 1s/2s moves → cost is `((r+c)%2==1)?1:2`, no counter needed |
| **778** Swim in Rising Water | "water rises, travel is instant" | **Minimax** on cell values | Treating it as a sum. Forgetting `grid[0][0]` is on the path | "Which of the three tools and why" → answer with the §5.1 table |
| **1631** Path With Minimum Effort | "effort = the largest single climb" | **Minimax** on `abs(edge diff)` | Seeding the start with `heights[0][0]` instead of 0 — the weight is on the edge | "Report the route" → `parent[]`; "10^5 queries" → DSU offline |
| **1102** Path With Max Min Value | "score = the weakest cell on the route" | **Maximin**, max-heap, key is a `min` | Leaving the heap as a min-heap, or flipping only one of the three things | "Diagonal moves allowed?" → only the direction table changes |
| **2812** Safest Path in a Grid | "safeness = distance to the nearest thief" | Multi-source BFS **then** maximin | Computing safeness lazily inside the path search. Ignoring a thief on the start or end cell | "Return the path"; "thieves that move" → recompute the derived grid per time step |
| **1970** Last Day to Cross | "cells flood on day i, walk top row to bottom row" | Binary search + BFS, or **reverse-time DSU** | Binary search bias: this is *last true*, so `middle = low + (high-low+1)/2`. DSU off-by-one: land after adding `cells[i..end]` is day `i` | "What if cells could also **un**-flood?" → binary search survives, DSU does not |
| **2503** Max Points From Grid Queries | "for each query, count cells reachable with value < q" | **Offline**: sort queries, one growing min-heap | `<` not `<=`. Returning answers in sorted order instead of the original order. Answer 0 when `grid[0][0] >= q` | "Queries arrive online" → you lose the offline sweep; per-query BFS or a persistent DSU |
| **3243** Shortest Distance After Road Additions | "add a road, report 0→n-1 each time" | Re-BFS per query (n, q ≤ 500) | Over-engineering before reading the constraints | LC 3244: non-crossing roads → collapse intervals with DSU-style path shrinking, O(n+q) |
| **2045** Second Minimum Time | "second **strictly** greater time, traffic lights" | BFS with `best[]` + `secondBest[]`, then a clock simulation | Arriving exactly at `change` is **red**, not green. Applying a wait after the final hop. Confusing "second shortest" with "second distinct route" | "k-th minimum" → keep k distances per node, push at most k times each |
| **909** Snakes and Ladders (bonus) | "roll a die, jump if a snake or ladder starts there" | Plain BFS on an implicit board | Following a chain of jumps. Marking the pre-jump square visited | "Minimise the number of ladders used instead" → 0-1 BFS |

### The five sentences that route every one of these

1. Every move costs the same → **BFS**.
2. Many starting points, "nearest of any" → **multi-source BFS**, one pass, not one per source.
3. Costs are only 0 and 1 → **0-1 BFS**, front for free, back for paid.
4. There is a schedule or a gate you must wait for → **Dijkstra with a modified relax**, and
   check whether waiting is free (3341) or parity-locked (2577).
5. The answer is a single worst step, not a total → **minimax/maximin**, pick one of the three
   tools out loud.

---

## 7. Tradeoffs and limitations

### 7.1 BFS vs 0-1 BFS vs Dijkstra — where each one stops working

| | BFS | 0-1 BFS | Dijkstra |
|---|---|---|---|
| Weights it handles | all equal | exactly {0, 1} | any ≥ 0 |
| Structure | queue | deque | binary heap |
| Distinct keys held at once | 2 (`d`, `d+1`) | 2 (`d`, `d+1`) | unbounded |
| Time | O(V + E) | O(V + E) | O(E log V) |
| Node insertions | 1 per node | O(1) amortised, can repeat | up to O(E) with lazy deletion |
| Needs a stale check on pop | no | yes | yes |
| Breaks when | a single 0-weight edge appears | a weight of 2 appears | a negative weight appears |
| Escape hatch | → 0-1 BFS | → Dial's buckets ({0..C}), then Dijkstra | → Bellman-Ford |

**Why one 0-edge breaks BFS.** BFS closes a level and never reopens it. A 0-weight edge would let
a node be reached at the *same* distance after its level has already been processed, so the
frontier is no longer a clean level. The deque fixes it by allowing a re-insertion at the front.

**Why one weight of 2 breaks 0-1 BFS.** The deque invariant is that at most two distinct distance
values are inside. A weight of 2 would push `d+2` while `d+1` entries exist, so a later pop could
return a non-minimum. With weights in `{0..C}` you can still avoid a heap by using `C+1` cyclic
buckets (Dial's algorithm) — worth one sentence if the interviewer bounds the weights.

**When to just use Dijkstra anyway.** If the weight set is `{0,1}` but the code is already
Dijkstra-shaped, the heap costs you a log factor and buys you simplicity. At `V = 10^5` that log
is 17. Say the tradeoff, then pick the deque if they care about the constant.

### 7.2 The bottleneck trio, compared honestly

| | Binary search + BFS | Modified Dijkstra | Sort + DSU |
|---|---|---|---|
| Time | O((V+E) log W) | O(E log V) | O(E log E) for the sort, then O(E α) |
| Extra structure | none | heap | DSU |
| Correctness argument | monotone predicate — the shortest to state | "popped is final" needs re-arguing for `max`/`min` | Kruskal + the MST cycle property |
| Gives distance to **all** nodes | no | **yes** | no |
| Works **online** (queries you have not seen yet) | yes | yes | **no** |
| Handles many thresholds cheaply | one search each | one pass total | **best** — one sweep answers all |
| Handles deletions over time | yes (re-search) | yes (re-run) | only by **reversing** the timeline |
| Handles real-valued weights | needs an epsilon or the value list | **yes** | **yes** |
| Also returns the path | no | yes, with `parent[]` | awkwardly (walk the DSU tree) |
| Lines of code | fewest | middle | most |
| Risk in an interview | binary-search boundary bias (`first true` vs `last true`) | forgetting the stale-entry skip | forgetting DSU cannot delete |

**How to choose in 10 seconds.**
- One query, one source, one target → **binary search**. Easiest to justify, hardest to break.
- Need the bottleneck to every node, or need the path → **modified Dijkstra**.
- Many thresholds, or the input is already a sorted edge list, or the values are a permutation →
  **DSU**, and say the word *offline*.
- Cells or edges disappear over time → **DSU on the reversed timeline**, because insertion is easy
  and deletion is impossible.

### 7.3 Limitations of this whole family, and the escape hatch for each

| Limitation | Symptom | Overcome by |
|---|---|---|
| BFS answers a *distance*, never a *count of routes* | "how many shortest paths?" | add `ways[]`, accumulate on equal, reset on better (§4 rung 2) |
| A 2-D `visited` grid discards carried state | wrong answer on "k breaks", "keys", "fuel left" | widen `visited` to the full state — `(r, c, used)` (§4 rung 4) |
| Bottleneck tools answer connectivity, not travel time | "and how long does that safest route take?" | two passes: derive the bottleneck value, then BFS restricted to cells meeting it |
| DSU cannot delete | destruction over time (1970, 803) | reverse the timeline; every removal becomes an insertion |
| DSU cannot measure distance | "how far", not "connected" | it is BFS or Dijkstra, not DSU. Do not force it |
| Multi-source BFS gives the nearest source, not *which* source | "which thief is closest?" | carry the source id alongside the distance in the queue |
| 0-1 BFS repeats insertions | TLE from a missing stale check | compare against the recorded best on pop and `continue` if stale |
| Dijkstra discards budget-constrained routes | "at most K stops" (LC 787) | expand the state to `(node, stopsUsed)`, or Bellman-Ford limited to K+1 rounds |
| Parity is invisible in the code | 2577 answers come out one second early | remember `(row+col) % 2` fixes the arrival parity on a 4-direction grid |
| Grid BFS with DFS recursion | stack overflow at 10^5 cells | BFS, or an explicit stack |
| Binary search on a huge value range | slow, or an infinite loop on reals | search the sorted list of distinct input values instead |

### 7.4 The complexity table to have memorised

| Tool | Time | Space | Anchor problem |
|---|---|---|---|
| Plain BFS on a grid | O(rows · cols) | O(rows · cols) | 1091 |
| Multi-source BFS | O(rows · cols) | O(rows · cols) | 542, 2812 phase 1 |
| 0-1 BFS | O(V + E) | O(V) | 1368, 2290, 3286 |
| Dial's buckets, weights {0..C} | O(V·C + E) | O(V + C) | — (mention only) |
| Minimax / maximin Dijkstra | O(rows · cols · log(rows · cols)) | O(rows · cols) | 778, 1631, 1102, 2812 phase 2 |
| Binary search + BFS | O(rows · cols · log W) | O(rows · cols) | 1970, 778 |
| Sort + DSU sweep | O(N log N + N α) | O(N) | 778, 2503, 1970 reverse |
| State BFS `(cell, budget)` | O(rows · cols · budget) | O(rows · cols · budget) | 1293 |
| Second-shortest BFS | O(V + E) | O(V + E) | 2045 |
| Re-BFS per query | O(queries · (V + E)) | O(V + E) | 3243 |

---

## 8. What to say in the first 60 seconds of one of these problems

A script that works on every problem in this file:

1. **Name the objective.** "The answer is a count of moves" / "a sum of 0s and 1s" / "a single
   worst step". This one sentence chooses the tool.
2. **Name the tool and the reason.** "Costs are only 0 and 1, so 0-1 BFS gives me linear time
   instead of Dijkstra's log factor."
3. **State the invariant.** "The deque holds at most two distinct distances, so its front is
   always a minimum — that is why this is correct without a heap."
4. **Name the brute force you are rejecting and why.** "A DFS over all rotation subsets is 4^(mn);
   keeping the best cost per cell collapses it."
5. **Say the trap before you fall into it.** "I will mark cells on push, and I will keep a cost
   array rather than a boolean visited, because a cell can be improved after it is first seen."

Then write the code. The five sentences above are what gets scored; the code is what confirms it.
