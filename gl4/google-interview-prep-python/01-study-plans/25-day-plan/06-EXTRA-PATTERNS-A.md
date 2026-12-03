# Extra Patterns A — six techniques the 25-day core does not teach

These are not new days. Each one is a 20–30 minute evening add-on. Bolt it onto the evening of
the day whose pattern family it extends, so the recognition sits next to its neighbours.

| Q | LC | Technique | Attach to |
|---|---|---|---|
| Q1 | 239 | Monotonic **deque** for a fixed-size window maximum | **evening of Day 5** (Day 5 is the monotonic stack) |
| Q2 | 329 | DFS with a memo on a grid that is secretly a DAG | **evening of Day 11** (Day 11 is grid DFS/BFS) |
| Q3 | 1192 | Tarjan bridges with `discoveryTime` and `lowestReachable` | **evening of Day 12** (Day 12 is topo sort, union-find, Dijkstra) |
| Q4 | 307 | Fenwick tree (BIT) for point update and range sum | **evening of Day 23** (Day 23 is design) |
| Q5 | 149 | Slope hashing with a reduced fraction | **Day 22 evening** (Day 22 is arithmetic discipline) |
| Q6 | 332 | Hierholzer walk for an Eulerian path | **Day 13 evening** (Day 13 is state-space search) |

Run the edge sweep from `03-EDGE-CASE-MASTER.md` on all six, same as any core problem.

---

## Q1. Peak server load over a rolling window · LC 239 — Sliding Window Maximum

**The problem (as an interviewer would say it)**
You collect one CPU load reading per second from a server. The dashboard shows the peak load
over the last k seconds, and it refreshes every second. So for each second, you need the
largest reading inside the window that ends there. Return the list of peaks, one per window.

**Input / Output**
- Input: `values` (array of ints, one reading per second), `windowSize` (int, called k)
- Output: array of the maximum in every window of `windowSize` consecutive readings
- Constraints: 1 <= n <= 100000, values fit in `int`, 1 <= k <= n

**Example**
```
Input:  values = [3,3,2,5,5,1,4,2,2], windowSize = 3
Output: [3,5,5,5,5,4,4]
Why:    the windows are [3,3,2], [3,2,5], [2,5,5], [5,5,1], [5,1,4], [1,4,2], [4,2,2].
```

**How to recognise it (under 2 minutes)**
- "Window of size k" -> a fixed-size window, so nothing shrinks or grows.
- "Maximum" -> an aggregate with no inverse. A sum can be un-added; a maximum cannot.
- "For every window" -> n answers, so the per-window cost must be about O(1).
- If a DP transition reads `max(dp[i-k .. i-1])`, you are on this same pattern.

**The idea in plain words**
Keep a short list of the readings that could still become the window maximum. A reading is
useless once a newer reading is at least as large. It is also useless once it drops out of
the window. So the list has two exits, and both are cheap if you keep it ordered.

Store indexes, not values. Age is an index comparison, and duplicate values make values
useless as identifiers.

*Key insight:* Day 5 used a monotonic **stack** because elements left for exactly one reason:
a newer element dominated them. A stack only opens at the top. Here elements also leave from
the **front**, because they get old and fall out of the window. The oldest index sits at the
bottom of a stack, and a stack cannot pop its bottom. That is the whole reason this pattern
needs a **deque**.

Name the two exits before you code. Front = age. Back = dominance.

**Approach step by step**
1. Keep a deque of indexes. Their values decrease from front to back.
2. At each step `right`, compute `oldestAllowed = right - windowSize + 1`.
3. If the front index is older than `oldestAllowed`, pop it from the front.
4. While the back index has a value `<=` the new value, pop it from the back.
5. Push `right` at the back.
6. Once `right >= windowSize - 1`, the front index holds the window maximum. Record it.

**Complexity**
- Time: O(n) because each index is pushed once and popped at most once.
- Space: O(k) because the deque never holds indexes from outside the window.

**Edge cases to say out loud**
- `windowSize == 1` -> the output equals the input. The deque holds one index.
- `windowSize == n` -> one output value, the global maximum. Nothing ever ages out.
- Readings strictly decreasing -> the deque fills to exactly k, and the front expires each step.
- Readings strictly increasing -> the back pop clears the deque every step, so size stays 1.
- Duplicates -> with `<=` on the back pop you keep only the newest of an equal run. That is
  safe, because a later equal reading survives longer.
- All values negative -> correct here, because the answer is read from the deque, not from a
  variable seeded with 0.
- `len(values)` is a plain Python int, so there is no unsigned underflow, but a negative index such as `values[i - 1]` with `i = 0` silently wraps to the last element. Guard it.

**Python solution**
```python
from collections import deque

class Solution:
    def maxSlidingWindow(self, values: list[int], windowSize: int) -> list[int]:
        n = len(values)

        # Indexes only. Their values decrease from front to back, so the front index
        # always holds the maximum of the current window.
        indexes: deque[int] = deque()

        answer: list[int] = []

        for right in range(n):
            oldest_allowed = right - windowSize + 1

            # FRONT = age. At most one index can fall out per step, so this is an if.
            if indexes and indexes[0] < oldest_allowed:
                indexes.popleft()

            # BACK = dominance. An older reading that is not larger can never win again,
            # because the new reading both beats it and outlives it.
            while indexes and values[indexes[-1]] <= values[right]:
                indexes.pop()

            indexes.append(right)

            if right >= windowSize - 1:
                answer.append(values[indexes[0]])
        return answer
```

**State-wise dry run**
Input: `values = [3,3,2,5,5,1,4,2,2]`, `windowSize = 3`

| Step | right | value | Front expiry | Back pops | Deque indexes | Deque values | Output so far | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 3 | none | none | [0] | [3] | — | First reading. The window is not full yet. |
| 2 | 1 | 3 | none | popped 0 (3 <= 3) | [1] | [3] | — | A duplicate arrives. The older 3 goes, because the newer 3 lives longer. |
| 3 | 2 | 2 | none | none | [1,2] | [3,2] | [3] | Window is full. Front index 1 holds the maximum 3. |
| 4 | 3 | 5 | none | popped 2, then 1 | [3] | [5] | [3,5] | 5 beats every stored reading, so the deque empties first. |
| 5 | 4 | 5 | none | popped 3 (5 <= 5) | [4] | [5] | [3,5,5] | Duplicate 5. Keep only the newer index. |
| 6 | 5 | 1 | none | none | [4,5] | [5,1] | [3,5,5,5] | 1 is smaller, so it waits behind the 5. |
| 7 | 6 | 4 | none | popped 5 (1 <= 4) | [4,6] | [5,4] | [3,5,5,5,5] | 4 outranks the waiting 1. Index 4 still holds the maximum. |
| 8 | 7 | 2 | popped 4 (4 < 5) | none | [6,7] | [4,2] | [3,5,5,5,5,4] | Index 4 aged out. The front exit fires, and 4 becomes the maximum. |
| 9 | 8 | 2 | none | popped 7 (2 <= 2) | [6,8] | [4,2] | [3,5,5,5,5,4,4] | Duplicate 2. Keep the newer index. |

Answer: **[3,5,5,5,5,4,4]**. Step 8 is the row that proves the front exit is needed: the
maximum did not lose to a bigger value, it simply got too old.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1438 — Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit**: two
  deques, one decreasing for the maximum and one increasing for the minimum. The window can
  shrink, so expiry becomes "index < left" instead of "aged past k".
- **LC 862 — Shortest Subarray with Sum at Least K**: the same two exits, applied to prefix
  sums. Pop the back while `prefix[back] >= prefix[right]`, and pop-and-record from the front
  while `prefix[right] - prefix[front] >= K`.
- **LC 1696 — Jump Game VI**: the transition is `dp[i] = values[i] + max(dp[i-k .. i-1])`. That
  is this problem run over the DP array as you fill it.

---

## Q2. Longest uphill hike on an elevation map · LC 329 — Longest Increasing Path in a Matrix

**The problem (as an interviewer would say it)**
You have an elevation map of a park as a grid of heights. A hiker starts on any cell and may
step north, south, east or west. The hiker refuses to step to a cell that is not strictly
higher than the current one. Find the number of cells on the longest possible hike.

**Input / Output**
- Input: `matrix` (grid of ints, the height of each cell)
- Output: the number of cells on the longest strictly increasing path
- Constraints: 1 <= rows, cols <= 200, values fit in `int`

**Example**
```
Input:  matrix = [[9,9,4],
                  [6,6,8],
                  [2,1,1]]
Output: 4
Why:    the hike 1 -> 2 -> 6 -> 9 goes up the left side and visits four cells.
```

**How to recognise it (under 2 minutes)**
- "Longest path" on a general graph is NP-hard. If the problem is meant to be solvable, the
  graph must be acyclic. Find the reason it is acyclic.
- "Strictly higher" is that reason. Every edge goes from a lower cell to a higher cell.
- "Longest path starting at a cell" is then a fixed number per cell, so a memo is legal.
- The same tell appears without a grid: "cost must strictly increase", "moves must strictly
  decrease". Both mean an implicit DAG.

**The idea in plain words**
Define one number per cell: the length of the longest uphill hike that starts there. A cell
that has no higher neighbour has the value 1. Any other cell is 1 plus the best of its higher
neighbours. Compute it once per cell and store it.

Every cell is a legal starting point, so take the largest stored value at the end.

*Key insight:* there is **no visited set here, and that is a correctness statement, not a
speed trick**. Heights strictly increase along every edge, so a hike can never return to a
cell it left. Cycles are impossible, so "longest hike from this cell" cannot depend on how you
arrived. In a flood fill like LC 200 you mark visited because the graph really does have
cycles and you only care about reachability. Here you memoise, because you care about a value
per cell.

**Approach step by step**
1. Make a memo grid `longestFrom`, filled with 0. Zero means not computed.
2. Write `walkFrom(row, col)`: return the memo if it is non-zero.
3. Start `best` at 1, for the path made of this cell alone.
4. For each of the four neighbours that is strictly higher, try `1 + walkFrom(neighbour)`.
5. Store `best` in the memo and return it.
6. Call `walkFrom` on every cell and keep the largest result.

**Complexity**
- Time: O(rows · cols) because each cell is computed once and each of its 4 edges read once.
- Space: O(rows · cols) for the memo, plus recursion depth up to rows · cols.

**Edge cases to say out loud**
- Empty matrix or empty first row -> return 0. Check both before touching `matrix[0]`.
- A 1x1 grid -> 1.
- All cells equal -> 1. There are no edges at all, which is what tests the strict comparison.
  Using `>=` would build cycles and the recursion would never end.
- A strictly increasing snake filling the grid -> the answer is rows · cols, and so is the
  recursion depth. At 200x200 that is 40000 frames, which passes but is worth naming. Name the
  peeling variant below as the recursion-free fix.
- Negative heights and scattered duplicates need no special handling. Equal neighbours are
  simply not edges.
- Write the memo once, after the cell is fully computed. Never store a partial value.

**Python solution**
```python
import sys

class Solution:
    def longestIncreasingPath(self, matrix: list[list[int]]) -> int:
        if not matrix or not matrix[0]:
            return 0

        sys.setrecursionlimit(10_000)  # deep DFS on large grids (or convert to a topological-order iteration)
        self.grid = matrix
        self.row_count = len(self.grid)
        self.col_count = len(self.grid[0])

        # longest_from[row][col] = number of cells on the longest uphill hike that STARTS
        # at that cell. 0 means "not computed", which is safe because every real answer
        # is at least 1.
        self.longest_from = [[0] * self.col_count for _ in range(self.row_count)]

        best = 0
        for row in range(self.row_count):
            for col in range(self.col_count):
                best = max(best, self._walk_from(row, col))   # every cell is a legal start
        return best

    def _inside_grid(self, row: int, col: int) -> bool:
        return 0 <= row < self.row_count and 0 <= col < self.col_count

    def _is_uphill(self, from_row: int, from_col: int, to_row: int, to_col: int) -> bool:
        return self.grid[to_row][to_col] > self.grid[from_row][from_col]   # strict, so ties are not edges

    # No visited set on purpose. Every edge goes strictly uphill, so a hike can never
    # revisit a cell. That makes this a pure function of (row, col), which is what
    # licenses the memo.
    def _walk_from(self, row: int, col: int) -> int:
        if self.longest_from[row][col] != 0:
            return self.longest_from[row][col]

        row_step = (1, -1, 0, 0)
        col_step = (0, 0, 1, -1)

        best = 1                                  # the hike made of this cell alone
        for direction in range(4):
            next_row = row + row_step[direction]
            next_col = col + col_step[direction]
            if not self._inside_grid(next_row, next_col):
                continue
            if not self._is_uphill(row, col, next_row, next_col):
                continue
            best = max(best, 1 + self._walk_from(next_row, next_col))

        self.longest_from[row][col] = best        # write once, fully computed
        return best
```

**State-wise dry run**
Input: `matrix = [[9,9,4],[6,6,8],[2,1,1]]`. Rows are numbered 0 to 2 from the top.

| Step | Cell | Height | Uphill neighbours and their stored value | best | Memo written | Answer so far | What happened |
|---|---|---|---|---|---|---|---|
| 1 | (0,0) | 9 | none | 1 | longestFrom[0][0] = 1 | 1 | Right is an equal 9 and below is a lower 6. Neither is an edge. |
| 2 | (0,1) | 9 | none | 1 | longestFrom[0][1] = 1 | 1 | Same reason. Equal neighbours are not edges. |
| 3 | (1,2) | 8 | none | 1 | longestFrom[1][2] = 1 | 1 | Reached while computing (0,2). 8 is a local peak. |
| 4 | (0,2) | 4 | (1,2)=8 gives 1, (0,1)=9 gives 1 | 2 | longestFrom[0][2] = 2 | 2 | Best neighbour contributes 1, so 4 gets 1 + 1. |
| 5 | (1,0) | 6 | (0,0)=9 gives 1 | 2 | longestFrom[1][0] = 2 | 2 | Only the 9 above is higher, and it was already stored. |
| 6 | (1,1) | 6 | (0,1)=9 gives 1, (1,2)=8 gives 1 | 2 | longestFrom[1][1] = 2 | 2 | Both lookups hit the memo, so nothing recurses. |
| 7 | (1,2) | 8 | memo hit | 1 | already 1 | 2 | The outer loop reaches it and reads the stored 1 in O(1). |
| 8 | (2,0) | 2 | (1,0)=6 gives 2 | 3 | longestFrom[2][0] = 3 | 3 | The hike 2 -> 6 -> 9. |
| 9 | (2,1) | 1 | (1,1)=6 gives 2, (2,0)=2 gives 3 | 4 | longestFrom[2][1] = 4 | 4 | Stepping left into the 2 wins. Its right neighbour is an equal 1, so not an edge. |
| 10 | (2,2) | 1 | (1,2)=8 gives 1 | 2 | longestFrom[2][2] = 2 | 4 | Left is an equal 1 and not an edge, so only the 8 above counts. |

Answer: **4**, from step 9. That cell is the start of the hike 1 -> 2 -> 6 -> 9. Steps 6 and 7
are what keep the all-cells loop linear: they read the memo instead of recursing.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2328 — Number of Increasing Paths in a Grid**: the same DAG, but the memo holds a count
  instead of a maximum. Use `ways[cell] = 1 + sum of ways[higher neighbours]`, taken mod 1e9+7.
- **LC 1102 — Path With Maximum Minimum Value**: the contrast case. There is no monotone rule,
  so the graph has cycles and a memo is illegal. Use binary search on the answer, or a max-heap
  Dijkstra.
- **LC 310 — Minimum Height Trees**: the peeling reflex from Day 12, which is also the
  recursion-free twin of this problem. Count each cell's uphill out-degree, seed a queue with
  the local peaks, then peel layer by layer. The number of layers is the answer.

---

## Q3. Single points of failure in a network · LC 1192 — Critical Connections in a Network

**The problem (as an interviewer would say it)**
You run a network of servers joined by cables. Every server can currently reach every other
server through some chain of cables. A cable is critical if cutting it splits the network, so
that some pair of servers can no longer reach each other. Return all critical cables.

**Input / Output**
- Input: `n` (number of servers, labelled 0 to n-1), `connections` (list of `[a, b]` cables)
- Output: list of the critical cables, in any order, with endpoints in any order
- Constraints: 1 <= n <= 100000, n-1 <= cables <= 100000, no repeated cable, no self cable

**Example**
```
Input:  n = 4, connections = [[0,1],[1,2],[2,0],[1,3]]
Output: [[1,3]]
Why:    0, 1 and 2 form a triangle, so each of those cables has a detour. Server 3 hangs
        off server 1 by one cable, so cutting it isolates server 3.
```

**How to recognise it (under 2 minutes)**
- "Removing it disconnects the graph" is the definition of a **bridge**.
- Other wordings that mean bridge: critical connection, single point of failure, edge on no cycle.
- The size bound kills the direct approach. Removing each cable and re-checking connectivity is
  about 100000 x 200000, which is 2 x 10^10 operations. Say the number, then say Tarjan.
- Union-find cannot answer this. It tells you what is connected, not what is critical. This is
  one of the few graph problems where the Day 12 union-find toolkit does not apply.

**The idea in plain words**
Do one DFS. It turns the graph into a rooted tree plus some extra edges. In an undirected
graph every extra edge points back to an ancestor, never sideways. So for each tree edge, ask
one question: can anything below it climb back up past it?

Give each server two numbers. `discoveryTime[node]` is when the DFS first reached it.
`lowestReachable[node]` is the smallest discovery time its subtree can reach. That route may
use tree edges plus at most one back edge. It never uses the edge you arrived on.

*Key insight:* for a tree edge from `node` to `child`, the bridge condition is
**`lowestReachable[child] > discoveryTime[node]`**, with a strict `>`. Read it plainly:
nothing under `child` can reach `node` or anything above `node` by another route, so this
cable is the only link. Equality means a back edge landed exactly on `node`, so a cycle runs
through the cable and it is not a bridge.

*The articulation point contrast:* an articulation point is a **server** whose removal splits
the network, not a cable. A non-root server is one when some child has
`lowestReachable[child] >= discoveryTime[node]`, with `>=` instead of `>`. The root is one
when it has two or more DFS children. Neither property implies the other. The leaf end of a
bridge has degree 1 and is not an articulation point. Two triangles sharing one server give an
articulation point and no bridges at all.

**Approach step by step**
1. Build an adjacency list storing `(neighbour, edgeId)` for each cable.
2. Set every `discoveryTime` to -1, meaning undiscovered.
3. In `explore(node, arrivingEdge)`, stamp `discoveryTime` and `lowestReachable` with the timer.
4. Skip the neighbour reached through `arrivingEdge`, matched **by edge id, not by server id**.
5. For an undiscovered neighbour, recurse, then take `min` with its `lowestReachable`, then
   test the bridge condition.
6. For an already discovered neighbour, take `min` with its `discoveryTime`, not its
   `lowestReachable`.
7. Start `explore` from every undiscovered server, because the input may be several components.

**Complexity**
- Time: O(n + cables) because each server and each cable is handled once.
- Space: O(n + cables) for the adjacency list, plus recursion depth up to n.

**Edge cases to say out loud**
- `n = 1` with no cables -> empty answer. `n = 2` with one cable -> that cable is a bridge.
- A tree with n-1 cables -> every cable is a bridge. Best sanity input.
- One single cycle -> no bridges at all. This is the input that catches a wrong `>=` in the
  bridge condition, which would report every cable.
- A disconnected input -> the outer loop over all servers is mandatory.
- Two parallel cables between the same pair -> neither is a bridge. Skipping the arriving edge
  by server id would drop both copies and report a bridge that does not exist. Skip by edge id.
  These constraints forbid repeats, so both versions pass. State the caveat anyway.
- A recursion depth of 100000 on a path graph is a real stack risk. Name an explicit stack, or
  a thread with a larger stack, as the production answer.

**Python solution**
```python
import sys

class Solution:
    UNDISCOVERED = -1
    NO_EDGE = -1

    def criticalConnections(self, n: int, connections: list[list[int]]) -> list[list[int]]:
        sys.setrecursionlimit(max(10_000, 2 * n))  # deep DFS: recursion depth can reach n
        self.neighbours: list[list[tuple[int, int]]] = [[] for _ in range(n)]   # (neighbour server, cable id)
        for edge_id, (server_a, server_b) in enumerate(connections):
            self.neighbours[server_a].append((server_b, edge_id))
            self.neighbours[server_b].append((server_a, edge_id))

        self.discovery_time = [self.UNDISCOVERED] * n   # when the walk first reached this server
        self.lowest_reachable = [0] * n                 # smallest time its subtree can climb back to
        self.timer = 0
        self.bridges: list[list[int]] = []

        # The network may arrive in several pieces, so start a walk from every server.
        for server in range(n):
            if self.discovery_time[server] == self.UNDISCOVERED:
                self._explore(server, self.NO_EDGE)
        return self.bridges

    # Nothing under `child` can climb to `node` or above it, so this cable is the only
    # link. Strict '>': equality means a back edge landed on `node` itself, so the cable
    # sits on a cycle.
    def _is_bridge(self, node: int, child: int) -> bool:
        return self.lowest_reachable[child] > self.discovery_time[node]

    def _explore(self, node: int, arriving_edge: int) -> None:
        self.discovery_time[node] = self.timer
        self.lowest_reachable[node] = self.timer
        self.timer += 1

        for nxt, edge_id in self.neighbours[node]:
            # Skip the cable we arrived on, matched by CABLE ID. Matching by server id
            # would also discard a second, parallel cable to the same server.
            if edge_id == arriving_edge:
                continue

            if self.discovery_time[nxt] == self.UNDISCOVERED:
                self._explore(nxt, edge_id)                       # tree edge
                self.lowest_reachable[node] = min(self.lowest_reachable[node], self.lowest_reachable[nxt])
                if self._is_bridge(node, nxt):
                    self.bridges.append([node, nxt])
            else:
                # Back edge to an ancestor. Use its discovery time, not its lowest value.
                self.lowest_reachable[node] = min(self.lowest_reachable[node], self.discovery_time[nxt])
```

**State-wise dry run**
Input: `n = 4`, `connections = [[0,1],[1,2],[2,0],[1,3]]`. Cable ids are 0, 1, 2, 3 in that order.

| Step | Action | Node | discoveryTime | lowestReachable | Bridge test | What happened |
|---|---|---|---|---|---|---|
| 1 | enter server 0 | 0 | 0 | 0 | — | Walk starts. Timer becomes 1. |
| 2 | tree cable 0-1 (id 0) | 1 | 1 | 1 | — | New server. Timer becomes 2. |
| 3 | tree cable 1-2 (id 1) | 2 | 2 | 2 | — | New server. Timer becomes 3. |
| 4 | back cable 2-0 (id 2) | 2 | 2 | 0 | — | Server 0 is already discovered, so 2 can climb back to time 0. |
| 5 | return into 1 | 1 | 1 | 0 | 0 > 1 is false | Server 2's subtree reaches above 1, so cable 1-2 is on a cycle. |
| 6 | tree cable 1-3 (id 3) | 3 | 3 | 3 | — | Server 3 has no other cable, so it cannot climb anywhere. |
| 7 | return into 1 | 1 | 1 | 0 | 3 > 1 is true | Nothing under 3 reaches 1 or above. **Cable 1-3 is a bridge.** |
| 8 | return into 0 | 0 | 0 | 0 | 0 > 0 is false | Server 1's subtree climbs back to 0, so cable 0-1 is on the cycle. |
| 9 | back cable 0-2 (id 2) | 0 | 0 | 0 | — | Server 2 is already discovered. Nothing changes. |

Answer: **[[1,3]]**. Only step 7 passed the strict test. Steps 5 and 8 are the triangle, where
a detour always exists.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1568 — Minimum Number of Days to Disconnect Island**: the answer is always 0, 1 or 2,
  and the 1 case is exactly "the island has an articulation point". Same two arrays, the `>=`
  comparator, and grid cells instead of a cable list.
- **LC 1489 — Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree**: the contrast.
  Critical there means critical to the MST weight, found by re-running Kruskal with an edge
  forced in or out. The shared word "critical" is a false lead.

---

## Q4. Live totals over a changing ledger · LC 307 — Range Sum Query - Mutable

**The problem (as an interviewer would say it)**
A warehouse tracks the stock count on each shelf, numbered in a row. Two requests arrive all
day long, mixed together. One sets the count on a single shelf to a new number. The other asks
for the total stock across a range of shelves. Both must be fast.

**Input / Output**
- Input: `nums` (starting counts) to the constructor, then calls to `update(index, newValue)`
  and `sumRange(left, right)`
- Output: `sumRange` returns the sum of `nums[left .. right]`, inclusive
- Constraints: 1 <= n <= 30000, |values| <= 100, up to 30000 calls

**Example**
```
Input:  nums = [1,3,5,7], sumRange(0,2), update(1,2), sumRange(0,2)
Output: 9, then 8
Why:    1+3+5 = 9. After shelf 1 becomes 2, the total is 1+2+5 = 8.
```

**How to recognise it (under 2 minutes)**
- Point update and range query, both online and mixed -> that pairing is the whole signature.
- A prefix-sum array gives O(1) queries but O(n) updates. A raw array gives O(1) updates but
  O(n) queries. Mixed traffic means both must be logarithmic.
- The deciding question: **is the operation invertible?** Sum, xor and count are. That lets you
  write `range(left, right) = prefix(right) - prefix(left - 1)`.
- If it is invertible, a Fenwick tree is enough. If not, that subtraction does not exist.

**The idea in plain words**
A Fenwick tree stores partial sums in one array. Node `i` holds the sum of a block of values
that ends at index `i`. The block length is `lowestBit(i)`, which is `i & -i`, the value of the
lowest set bit.

A prefix sum is then a walk down: strip the lowest set bit and add, repeat. An update is a
walk up: add the lowest set bit and add the difference, repeat. Each walk touches one node per
bit, so both are O(log n).

*Key insight:* the API sets a value, but the tree only knows how to add. So keep the live
values in a plain array and push `newValue - values[index]`. Forgetting to refresh that array
is the bug in this problem. The first update looks right and every later update to the same
shelf double-counts.

**When a Fenwick tree is enough, and when you need a segment tree**

| Requirement | Fenwick enough? | Why |
|---|---|---|
| Range sum, xor, or count with point updates | Yes | The operation is invertible, so prefix subtraction works. |
| Range minimum, maximum, or gcd | No | You cannot subtract a prefix minimum. A segment tree combines disjoint node ranges instead. |
| Range add plus range sum | Just barely | Two Fenwick trees do it. There is no extension beyond that. |
| Range assign, or range add with lazy pushdown | No | Lazy propagation needs real tree nodes to park the pending update on. |
| Find the smallest index whose prefix reaches x, or a k-th order statistic | Only the prefix case | A Fenwick tree can binary-lift over its shape for prefix search. Anything richer needs a walk down a segment tree. |
| Node payload is not a number, such as a matrix product or a 4-tuple for max subarray in a range | No | A flat Fenwick array cannot hold a structured merge. |

Cross-reference `concepts/segment-tree/01-fundamentals.md`. Reconcile it with this file so you
have one Fenwick tree you can type from memory, not two half-remembered ones.

**Approach step by step**
1. Use a 1-indexed `tree` array of size n+1. Outside index `i` lives at tree node `i+1`.
2. Build in O(n): add each value into its own node, then push that node's total into its parent
   at `node + lowestBit(node)`.
3. `prefixSum(count)` returns the sum of `values[0 .. count-1]`. Walk down with
   `node -= lowestBit(node)`.
4. `update(index, newValue)` computes the difference, refreshes `values[index]`, then walks up
   from `index + 1` adding the difference.
5. `sumRange(left, right)` returns `prefixSum(right + 1) - prefixSum(left)`.

**Complexity**
- Time: build O(n), `update` O(log n), `sumRange` O(log n) because each walk strips or adds one
  bit per step.
- Space: O(n) for the tree plus O(n) for the live values.

**Edge cases to say out loud**
- Say the index convention out loud before coding: outside index `i` is tree node `i + 1`.
- `left == right` -> a single shelf. `left = 0, right = n-1` -> the whole row.
- `update(index, sameValue)` -> the difference is 0, a harmless no-op. The loop still ends.
- Repeated updates to the same shelf -> the case that catches a stale live-values array.
- Negative values and negative differences work fine. Say it, because a "tree of counts" mental
  model assumes non-negative.
- `n = 1` -> the tree has 2 slots. Guard the build's parent push with `parent <= size`.
- Here the total fits a 32-bit int. Python ints are unbounded anyway (in C++ use `long long` inside the tree; it costs nothing).

**Python solution**
```python
class NumArray:
    def __init__(self, nums: list[int]):
        self.size = len(nums)
        self.values = list(nums)          # live values, needed to turn "set" into "add"
        self.tree = [0] * (self.size + 1) # tree[node] = sum of a block of values ending at node
        # O(n) build. Put each value into its own node, then push that node's finished
        # total up to its parent. Cheaper than n separate O(log n) updates.
        for i in range(self.size):
            node = i + 1                    # outside index i lives at node i+1
            self.tree[node] += self.values[i]
            parent = node + self._lowest_bit(node)
            if parent <= self.size:
                self.tree[parent] += self.tree[node]

    def update(self, index: int, newValue: int) -> None:
        # The API SETS a value; the tree only knows how to ADD. So keep the live values
        # and push only the difference. A stale `values` array double-counts every later
        # update to the same index.
        difference = newValue - self.values[index]
        self.values[index] = newValue

        node = index + 1
        while node <= self.size:
            self.tree[node] += difference                  # walk UP to every covering node
            node += self._lowest_bit(node)

    def sumRange(self, left: int, right: int) -> int:
        # prefix_sum counts a number of elements, not an index, so the off-by-ones vanish.
        return self._prefix_sum(right + 1) - self._prefix_sum(left)

    # The lowest set bit is also the length of the block that this node covers.
    @staticmethod
    def _lowest_bit(node: int) -> int:
        return node & -node

    # Sum of values[0 .. count-1].
    def _prefix_sum(self, count: int) -> int:
        total = 0
        node = count
        while node > 0:
            total += self.tree[node]                       # walk DOWN, one set bit per step
            node -= self._lowest_bit(node)
        return total
```

**State-wise dry run**
Input: `nums = [1,3,5,7]`, then `sumRange(0,2)`, `update(1,2)`, `sumRange(0,2)`.
The tree is 1-indexed, so node 0 is unused.

| Step | Operation | tree[1] | tree[2] | tree[3] | tree[4] | What happened |
|---|---|---|---|---|---|---|
| 1 | start | 0 | 0 | 0 | 0 | Four empty nodes. |
| 2 | build index 0 | 1 | 1 | 0 | 0 | Value 1 goes into node 1. Parent is 1 + 1 = 2, so node 2 gets 1 too. |
| 3 | build index 1 | 1 | 4 | 0 | 4 | Value 3 is added to node 2, now 1+3. Parent is 2 + 2 = 4, so node 4 gets 4. |
| 4 | build index 2 | 1 | 4 | 5 | 9 | Value 5 goes into node 3. Parent is 3 + 1 = 4, so node 4 becomes 9. |
| 5 | build index 3 | 1 | 4 | 5 | 16 | Value 7 is added to node 4, now the whole total. Parent 8 is past the end. |
| 6 | sumRange(0,2) | 1 | 4 | 5 | 16 | prefixSum(3) reads node 3 then node 2: 5 + 4 = 9. prefixSum(0) is 0. |
| 7 | update(1,2), walk step 1 | 1 | **3** | 5 | 16 | Difference is 2 - 3 = -1. Node 2 covers index 1, so it drops to 3. |
| 8 | update(1,2), walk step 2 | 1 | 3 | 5 | **15** | Next node is 2 + 2 = 4, which also covers index 1. Node 8 is past the end, so stop. |
| 9 | sumRange(0,2) | 1 | 3 | 5 | 15 | prefixSum(3) now reads 5 + 3 = 8. |

Answer: **9 before the update, 8 after**. Steps 7 and 8 show why the update is O(log n): the
single changed shelf lives inside exactly two blocks, node 2 and node 4.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 315 — Count of Smaller Numbers After Self**: sweep from right to left, call
  `update(rank(value), +1)` and read `prefixSum(rank(value))`. Two differences from 307: you
  must compress values into ranks first, and the tree stores counts, not values.
- **LC 493 — Reverse Pairs** and **LC 327 — Count of Range Sum**: the same sweep over ranks
  with a different comparison. 327 runs it over prefix sums instead of the values.
- **LC 2179 — Count Good Triplets in an Array**, **LC 1409 — Queries on a Permutation With Key**,
  **LC 1649 — Create Sorted Array through Instructions**: the "how many seen so far are less
  than x" family. Same tree of counts, different sweep.

---

## Q5. Most stars on one straight line · LC 149 — Max Points on a Line

**The problem (as an interviewer would say it)**
A telescope camera gives you the pixel coordinates of stars in one photo. You want to find an
alignment: the largest group of stars that all sit on one straight line. Return how many stars
are in that group. The line can point in any direction.

**Input / Output**
- Input: `points` (list of `[x, y]` integer pairs)
- Output: the largest number of points that lie on one straight line
- Constraints: 1 <= n <= 300, coordinates in [-10000, 10000], all points distinct

**Example**
```
Input:  points = [[1,1],[3,2],[5,3],[4,1],[2,3],[1,4]]
Output: 4
Why:    (1,4), (2,3), (3,2) and (4,1) all sit on the line x + y = 5.
```

**How to recognise it (under 2 minutes)**
- A line is fixed by two points, and n is only 300. So the intended shape is a pair loop, about
  45000 pairs, not clever geometry.
- Fix one point as the anchor. Group every later point by its **direction from the anchor**.
  That finds every line through the anchor.
- Loop the anchor over all points and every line with two or more points is found.
- The hard part is the map key, so this is really an exact-arithmetic problem. It belongs with
  Day 22's gcd and overflow work, not with geometry.

**The idea in plain words**
You never build a line object and never compare two lines. For each anchor you count
directions, then add 1 for the anchor itself. A direction is the pair `(deltaX, deltaY)`.

The same direction can be written many ways, so you need one canonical form per direction.
Reduce the pair by its gcd, then fix its sign.

*Why floating-point slopes are unsafe.* Four separate reasons, and you should be able to say
all four:
1. `deltaY / deltaX` is inexact. Two different true slopes can round to the same `double`.
   Worse, two ways of computing the same slope can round differently. A hash map on `double`
   hashes the bits, so you get both false merges and false splits with one key type.
2. A vertical line makes `deltaX` zero, so the slope is infinity or a division by zero.
3. `0.0` and `-0.0` compare equal but can hash differently. Horizontal lines going left and
   going right may split into two buckets.
4. An epsilon comparison cannot be a hash key at all. It is not transitive, so it cannot define
   buckets. Choosing epsilon commits you to an O(n^3) pairwise scan.

*How a reduced fraction with a normalised sign fixes it.* Divide `deltaX` and `deltaY` by
`gcd(|deltaX|, |deltaY|)`. That collapses `(2,4)`, `(1,2)` and `(50,100)` into one pair. Then
force `deltaX > 0`, and when `deltaX` is 0 force `deltaY > 0`. That collapses `(1,2)` and
`(-1,-2)`, which are the same line walked in opposite directions. The result is exact, hashable,
and needs no special case for vertical. Skipping the sign step is the bug that reports 2 instead
of 3 on three collinear points straddling the anchor.

**Approach step by step**
1. If n is 2 or less, return n. Any two points are on a line.
2. For each `anchor`, make a fresh map from direction key to count.
3. For each `other` after the anchor, compute `deltaX` and `deltaY`.
4. If both deltas are 0, count it as a duplicate point and continue.
5. Otherwise build the canonical key: divide by the gcd, then fix the sign.
6. Bump the count for that key and track the largest count for this anchor.
7. The candidate answer is `largest count + duplicates + 1`.

**Complexity**
- Time: O(n^2 log C) because there are about n^2/2 pairs and each does one gcd.
- Space: O(n) for the per-anchor map, cleared on each outer step.

**Edge cases to say out loud**
- n of 1 or 2 -> return n. There is no pair to hash.
- A vertical line -> key `(0,1)`. A horizontal line -> key `(1,0)`. Both must be single stable
  keys, which is the whole reason to avoid slopes.
- Collinear points on both sides of the anchor -> the sign-fix case. Test
  `[[0,0],[1,1],[-1,-1]]`, which must give 3.
- Duplicate points -> not allowed by these constraints, but the classic version allows them.
  A duplicate has no direction and lies on every line through the anchor, so count it
  separately. Three lines of code buys immunity if the interviewer drops the rule.
- `gcd(0, k)` is `k`, so the gcd is 0 only when both deltas are 0. Route that case to the
  duplicate counter before dividing.
- Coordinates reach 10000, so deltas reach 20000. That fits an `int`, but compute in
  a tuple key (instead of a packed 64-bit integer) so the key packing cannot collide or overflow.

**Python solution**
```python
from math import gcd

class Solution:
    def maxPoints(self, points: list[list[int]]) -> int:
        n = len(points)
        if n <= 2:
            return n                     # any two points are on a line

        best = 1
        for anchor in range(n):
            # Lines are counted RELATIVE TO the anchor. A line through the anchor is
            # identified by its direction, so no global line object is ever needed.
            points_per_direction: dict[tuple[int, int], int] = {}
            same_point_as_anchor = 0     # sits on EVERY line through the anchor
            best_through_anchor = 0

            # Scanning only later points is lossless: every line is found at its
            # earliest point, and this halves the work.
            for other in range(anchor + 1, n):
                delta_x = points[other][0] - points[anchor][0]
                delta_y = points[other][1] - points[anchor][1]

                if delta_x == 0 and delta_y == 0:
                    same_point_as_anchor += 1
                    continue

                key = self._direction_key(delta_x, delta_y)
                points_per_direction[key] = points_per_direction.get(key, 0) + 1
                best_through_anchor = max(best_through_anchor, points_per_direction[key])

            best = max(best, best_through_anchor + same_point_as_anchor + 1)   # +1 = the anchor
        return best

    # One exact key per direction. No division, so no rounding and no infinity.
    # (A tuple key replaces the packed integer; Python ints can't overflow anyway.)
    @staticmethod
    def _direction_key(delta_x: int, delta_y: int) -> tuple[int, int]:
        # Step 1: reduce, so (1,2), (2,4) and (50,100) share a key.
        divisor = gcd(abs(delta_x), abs(delta_y))   # > 0 here
        delta_x //= divisor
        delta_y //= divisor

        # Step 2: fix the sign, so a point on the far side of the anchor lands on the
        # same key. (1,2) and (-1,-2) describe the same line.
        points_backwards = delta_x < 0 or (delta_x == 0 and delta_y < 0)
        if points_backwards:
            delta_x = -delta_x
            delta_y = -delta_y

        return (delta_x, delta_y)
```

**State-wise dry run**
Input: `points = [[1,1],[3,2],[5,3],[4,1],[2,3],[1,4]]`

| Step | Anchor | Other point | Raw (deltaX, deltaY) | After dividing by gcd | Key after sign fix | Count for key | Candidate for anchor | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | (1,1) | (3,2) | (2,1) | gcd 1 -> (2,1) | (2,1) | 1 | 2 | First direction seen from this anchor. |
| 2 | (1,1) | (5,3) | (4,2) | gcd 2 -> (2,1) | (2,1) | 2 | 3 | Same reduced direction, so three points are on one line. |
| 3 | (1,1) | (4,1) | (3,0) | gcd 3 -> (1,0) | (1,0) | 1 | 3 | A horizontal direction, stored exactly as (1,0). |
| 4 | (1,1) | (2,3) | (1,2) | gcd 1 -> (1,2) | (1,2) | 1 | 3 | A new direction. |
| 5 | (1,1) | (1,4) | (0,3) | gcd 3 -> (0,1) | (0,1) | 1 | 3 | A vertical direction, with no division by zero. |
| 6 | (3,2) | (5,3) | (2,1) | gcd 1 -> (2,1) | (2,1) | 1 | 2 | Fresh map, because the anchor changed. |
| 7 | (3,2) | (4,1) | (1,-1) | gcd 1 -> (1,-1) | (1,-1) | 1 | 2 | deltaX is positive, so the sign fix does nothing. |
| 8 | (3,2) | (2,3) | (-1,1) | gcd 1 -> (-1,1) | (1,-1) | 2 | 3 | This point is on the far side of the anchor. The sign fix merges it. |
| 9 | (3,2) | (1,4) | (-2,2) | gcd 2 -> (-1,1) | (1,-1) | 3 | **4** | A third point on that same line. Best row of the whole run. |
| 10 | (5,3) | (4,1) | (-1,-2) | gcd 1 -> (-1,-2) | (1,2) | 1 | 2 | Sign fix flips both deltas. |
| 11 | (5,3) | (2,3) | (-3,0) | gcd 3 -> (-1,0) | (1,0) | 1 | 2 | Horizontal again, and the sign fix normalises it. |
| 12 | (5,3) | (1,4) | (-4,1) | gcd 1 -> (-4,1) | (4,-1) | 1 | 2 | Nothing shares this direction. |
| 13 | (4,1) | (2,3) | (-2,2) | gcd 2 -> (-1,1) | (1,-1) | 1 | 2 | Same line as step 9, found again from a later anchor. |
| 14 | (4,1) | (1,4) | (-3,3) | gcd 3 -> (-1,1) | (1,-1) | 2 | 3 | Only two of the four points remain after this anchor. |
| 15 | (2,3) | (1,4) | (-1,1) | gcd 1 -> (-1,1) | (1,-1) | 1 | 2 | Last pair. Anchor (1,4) has no later point, so its candidate is 1. |

Answer: **4**, from step 9. Those four points are (1,4), (2,3), (3,2) and (4,1). Without the
sign fix, steps 8 and 9 would land in a separate bucket and this anchor would report 2.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1232 — Check If It Is a Straight Line** and **LC 1502 — Can Make Arithmetic Progression**:
  the same collinearity test with no division at all. Cross-multiply with
  `deltaY1 * deltaX2 == deltaY2 * deltaX1`. Use that form for a yes-or-no answer, and keep the
  gcd form when you need to group.
- **LC 447 — Number of Boomerangs**: the same anchor-and-bucket shape, keyed on squared distance
  instead of direction. The fold becomes a sum of `count * (count - 1)`.
- **LC 2481 — Minimum Cuts to Divide a Circle**: another "exact form beats a float" problem in
  the same Day 22 family. The transferable skill is canonicalisation, not geometry.

---

## Q6. Use every ticket in the stack · LC 332 — Reconstruct Itinerary

**The problem (as an interviewer would say it)**
A travel agent hands you a pile of one-way flight tickets. Each ticket names a departure and an
arrival airport. You start at JFK and must use every single ticket exactly once. Return the
order of airports you visit. If several orders work, return the one that is smallest when read
as a list of airport codes.

**Input / Output**
- Input: `tickets` (list of `[from, to]` airport code pairs)
- Output: the list of airports visited, length `len(tickets) + 1`
- Constraints: 1 <= tickets <= 300, codes are 3 uppercase letters, a valid itinerary exists

**Example**
```
Input:  tickets = [["JFK","SFO"],["JFK","ATL"],["SFO","ATL"],["ATL","JFK"],["ATL","SFO"]]
Output: ["JFK","ATL","JFK","SFO","ATL","SFO"]
Why:    all five tickets are used, and taking ATL before SFO from JFK reads smaller.
```

**How to recognise it (under 2 minutes)**
- "Use every ticket exactly once" means every **edge** exactly once. That is an Eulerian path.
- "Visit every airport" would be a different, NP-hard problem. Read the sentence carefully.
- Tickets are directed and can repeat, so this is a directed multigraph. Use a heap (or `Counter`), never
  `set`.
- "Smallest reading order" plus a fixed start means take the smallest unused destination first.

**The idea in plain words**
Walk greedily. At each airport take the alphabetically smallest ticket you have not used, and
cross it off before you move. Eventually you land somewhere with no unused tickets. Append that
airport to a list, back out one step, and keep walking. Reverse the list at the end.

*Why plain backtracking is too slow.* Backtracking treats this as a search. It tries a
destination, recurses, and if it fails to use every ticket it undoes the move and tries the
next one. The undo is what kills it. A hub with `k` near-identical outgoing tickets can force
about `k!` orderings. Worse, a failing branch looks exactly like the winning one until the very
last ticket.

*Why the greedy walk never has to undo.* If a valid itinerary from JFK exists, a walk that
consumes tickets can only get stuck at the itinerary's **final** airport. Every other airport
you enter still has an unused outgoing ticket, because its in-degree and out-degree say so. So
getting stuck is not a mistake to undo. It is a finished tail of the answer.

That is why you append on the way out and reverse. The first airport to run dry is the end of
the itinerary. When a greedy detour dead-ends early, its airports are appended before the
airports that still hold unused tickets. After the reverse, that detour lands in exactly the
right place. Backtracking would pay a factorial to discover the same placement.

**Approach step by step**
1. Build `unused_flights`, a map from airport to a min-heap of destinations.
2. Write `visit(airport)`. Loop while that airport still has an unused destination.
3. Take the smallest destination, pop it from the heap, then recurse into it.
4. When the loop ends, append the airport to `route`.
5. Call `visit("JFK")`, then reverse `route`.

**Complexity**
- Time: O(E log E) because each of the E tickets is pushed and popped once from a heap.
- Space: O(E) for the map, plus recursion depth up to E.

**Edge cases to say out loud**
- Duplicate tickets such as `[["JFK","ATL"],["JFK","ATL"]]` -> heap/list (or `Counter`), not `set`. A `set`
  drops a ticket and the output comes out short.
- A terminal airport with no outgoing tickets -> `.get` returns `None`/empty. Do not
  dereference it, and do not use `operator[]`, which would insert a new key.
- A self-loop ticket such as `["JFK","JFK"]` -> handled with no special case.
- The output length must be exactly `len(tickets) + 1`. Cheapest self-check you have.
- Greedy alone is not enough. On `[["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]`, taking KUL first
  strands you, and the answer is JFK NRT JFK KUL. Run that input if you doubt the mechanic.
- One ticket -> two airports out.
- The existence rule is worth saying, not coding. Ignore isolated airports, and the graph must
  be connected. Then one of two cases holds. Either every airport has equal in and out degree.
  Or the start has one extra outgoing ticket and the end has one extra incoming ticket.

**Python solution**
```python
import heapq
from collections import defaultdict

class Solution:
    def findItinerary(self, tickets: list[list[str]]) -> list[str]:
        # A min-heap per airport does two jobs: it keeps destinations ordered, so the first
        # element is the smallest unused one, and it keeps duplicate tickets as separate edges.
        # (A sorted list popped from the end works too.)
        self.unused_flights: dict[str, list[str]] = defaultdict(list)
        for src, dst in tickets:
            heapq.heappush(self.unused_flights[src], dst)

        self.route: list[str] = []
        self._visit("JFK")

        # Airports were appended on the way out, so the route came out backwards.
        self.route.reverse()
        return self.route                       # len == len(tickets) + 1

    def _visit(self, airport: str) -> None:
        # (deep recursion: add sys.setrecursionlimit(...) for long itineraries, or make it iterative)
        while True:
            # Use .get rather than indexing the defaultdict: indexing would insert an
            # empty entry for an unseen airport.
            destinations = self.unused_flights.get(airport)
            if not destinations:
                break

            nxt = heapq.heappop(destinations)     # smallest unused destination; use the ticket BEFORE moving,
            self._visit(nxt)                      # or a cycle loops forever

        # Ran dry. This airport is the end of a finished tail of the itinerary.
        self.route.append(airport)
```

**State-wise dry run**
Input: `tickets = [["JFK","SFO"],["JFK","ATL"],["SFO","ATL"],["ATL","JFK"],["ATL","SFO"]]`

| Step | At airport | Unused tickets there | Action | route so far | What happened |
|---|---|---|---|---|---|
| 1 | JFK | ATL, SFO | take ATL | [] | ATL reads smaller than SFO, so take it first. |
| 2 | ATL | JFK, SFO | take JFK | [] | Same rule again. |
| 3 | JFK | SFO | take SFO | [] | The ATL ticket from JFK was already used in step 1. |
| 4 | SFO | ATL | take ATL | [] | Only one ticket here. |
| 5 | ATL | SFO | take SFO | [] | Only one ticket left at ATL. |
| 6 | SFO | none | append SFO | [SFO] | Ran dry. This is the itinerary's last airport, not a mistake. |
| 7 | ATL | none | append ATL | [SFO, ATL] | Backing out. All ATL tickets are used. |
| 8 | SFO | none | append SFO | [SFO, ATL, SFO] | Backing out again. |
| 9 | JFK | none | append JFK | [SFO, ATL, SFO, JFK] | Backing out. |
| 10 | ATL | none | append ATL | [SFO, ATL, SFO, JFK, ATL] | Backing out. |
| 11 | JFK | none | append JFK | [SFO, ATL, SFO, JFK, ATL, JFK] | Back at the start. The walk is over. |
| 12 | — | — | reverse | [JFK, ATL, JFK, SFO, ATL, SFO] | 6 airports, which is 5 tickets plus 1. |

Answer: **["JFK","ATL","JFK","SFO","ATL","SFO"]**. No step ever undid a move.

Now the input where greedy strands itself:
`tickets = [["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]`

| Step | At airport | Unused tickets there | Action | route so far | What happened |
|---|---|---|---|---|---|
| 1 | JFK | KUL, NRT | take KUL | [] | KUL reads smaller, so greedy takes it. |
| 2 | KUL | none | append KUL | [KUL] | Immediate dead end. Appended as a finished tail. |
| 3 | JFK | NRT | take NRT | [KUL] | Back at JFK, one ticket left. |
| 4 | NRT | JFK | take JFK | [KUL] | Only one ticket here. |
| 5 | JFK | none | append JFK | [KUL, JFK] | Ran dry. |
| 6 | NRT | none | append NRT | [KUL, JFK, NRT] | Backing out. |
| 7 | JFK | none | append JFK | [KUL, JFK, NRT, JFK] | Back at the start. |
| 8 | — | — | reverse | [JFK, NRT, JFK, KUL] | KUL ends up last, with no backtracking. |

Answer: **["JFK","NRT","JFK","KUL"]**. Step 2 looked like a wrong turn, but the reverse in step
8 places KUL at the end for free.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 753 — Cracking the Safe**: a de Bruijn sequence is an Eulerian circuit where the nodes
  are prefixes of length n-1 and the edges are digits. Same walk, same reverse. The only work
  is seeing what the nodes are.
- **LC 2097 — Valid Arrangement of Pairs**: the same walk, but you must find the start yourself.
  Compute out-degree minus in-degree per node, start at the unique +1 node, else anywhere.
- **LC 1743 — Restore the Array From Adjacent Pairs** and **LC 2601 — Prime Subtraction
  Operation**: the contrast pair, where a single plain pass beats machinery. In 1743 every node
  has degree 2 or less, so it is a walk from an endpoint. In 2601 one greedy left-to-right pass
  is enough. Do not over-tool either one.

---

## 60-second recap

| Q | LC | Problem | One-line takeaway |
|---|---|---|---|
| Q1 | 239 | Sliding Window Maximum | A deque, not a stack, because elements leave two ways: the back on dominance, the front on age. A stack has no bottom exit. Store indexes. |
| Q2 | 329 | Longest Increasing Path in a Matrix | Longest path only works on a DAG. Strict increase is what forbids cycles, so there is no visited set and the memo is legal. |
| Q3 | 1192 | Critical Connections in a Network | A bridge is an edge on no cycle, which is `lowestReachable[child] > discoveryTime[node]`, strict. Back edges use `discoveryTime`. Articulation points use `>=`. |
| Q4 | 307 | Range Sum Query - Mutable | A Fenwick tree works because sum is invertible. `node & -node` walks up on update and down on query. The API sets, the tree adds, so push the difference. |
| Q5 | 149 | Max Points on a Line | Count directions from an anchor, never lines. The key is the pair reduced by gcd with the sign fixed. Float slopes fail on precision, vertical lines and signed zero. |
| Q6 | 332 | Reconstruct Itinerary | Every edge once means an Eulerian path, so walk with Hierholzer in O(E log E). Backtracking is factorial because it undoes. Append on the way out, then reverse. |

**Short on time:** 239 and 332 are the two that get asked. 1192 and 307 are the two whose
templates you must type from memory. 329 and 149 are the two where one sentence carries the
answer: strict increase means a DAG, and reduce the fraction then fix the sign. Log each in
`PROGRESS.md` under the day it attaches to.
