# GRAPHS — File 02: CYCLES (every in and out)

Flagship topic. Cycles show up in prerequisite checking, deadlock detection, duplicate
finding, seating arrangements, grid patterns, and linked lists. The statement almost never
says "cycle". You have to hear it.

Assigned problems: 141, 142, 202, 287, 261, 684, 685, 1361, 802, 1059, 2360, 2127, 1559, 2359.

---

## 1. Mini decision map

First decide the graph type. Then decide what the question wants. The pair picks the tool.

### 1.1 Naming the graph type in 15 seconds

| What the input looks like | Graph type |
|---|---|
| `edges = [[a,b],...]`, no direction implied, "connected", "friends" | undirected |
| `prerequisites = [[a,b]]`, "before", "depends on", "points to" | directed |
| `favorite[i]`, `edges[i] = j`, `manager[i]`, `nums[i]` used as an index | **functional** (out-degree ≤ 1) |
| a linked list, or `x -> f(x)` repeated | implicit sequence (functional, one start) |
| `grid[row][col]` | grid (undirected, and always bipartite) |
| `n` nodes and exactly `n-1` edges | tree candidate |
| `n` nodes and exactly `n` edges | tree + one extra edge, so exactly one cycle region |

The functional case is the one people miss. Out-degree ≤ 1 means every walk is forced. No
branching, so you do not need DFS at all — you walk and timestamp.

### 1.2 Type × question → tool

| Question | Undirected | Directed | Functional | Grid |
|---|---|---|---|---|
| **exists?** | DFS carrying parent, or DSU union failure | DFS with `visited` + `pathVisited`, or Kahn `processed < V` | walk with timestamps; revisit inside this walk ⇒ cycle | DFS carrying parent **cell** |
| **which edge closed it?** | DSU: first failing `unite` (LC 684) | two-parent vs cycle case split (LC 685) | the edge into the first re-stamped node | — |
| **which nodes are ON a cycle?** | peel degree-1 leaves repeatedly | SCC with size > 1 (or self-loop) | Kahn peel; survivors are exactly the cycle nodes (LC 2127) | — |
| **which nodes can REACH a cycle?** | — | complement of safe states: topo-peel the reversed graph (LC 802) | walk and mark | — |
| **entry point** | — | — | Floyd phase 2, or timestamp of the re-stamped node (LC 142, 287) | — |
| **longest cycle** | NP-hard in general | NP-hard in general — say so | `clock - visitTime[meet]` (LC 2360) | — |
| **shortest cycle (girth)** | BFS from every node, look at non-tree edges | BFS from every node on the directed graph | equals the whole cycle you walk into | 4 if any 2×2 block matches |
| **count cycles** | independent cycles = `E - V + components` | — | number of distinct walks that close | — |
| **no cycle at all (validity)** | `E == V-1` **and** connected (LC 261) | topo sort completes (LC 207) | every walk ends at `-1` | — |

### 1.3 One-line recognition cues

- "can all courses be finished" → directed cycle detection.
- "return the edge that can be removed" → DSU, first failing union.
- "duplicate number, read-only array, O(1) space" → array as functional graph, Floyd.
- "happy number", "will it repeat forever" → implicit sequence, Floyd or a hash set.
- "everyone sits next to their favourite" → functional graph, cycle plus chains.
- "is it a valid tree / valid binary tree" → count edges, check indegree, check connected.
- "eventually safe" → cycle reachability, not cycle existence.

---

## 2. Core algorithms with their invariants

### 2.1 Undirected: DFS carrying the parent

```java
// Returns true if the component containing 'node' has a cycle.
static boolean hasCycleUndirected(int node, int parent,
                                  List<List<Integer>> adjacency,
                                  boolean[] visited) {
    visited[node] = true;

    for (int neighbour : adjacency.get(node)) {
        // The edge we arrived on is a single undirected edge stored twice.
        // Walking back along it is not a cycle, so skip exactly that one node.
        if (neighbour == parent) continue;

        if (visited[neighbour]) {
            // We reached an already-visited node by a DIFFERENT edge.
            // Two distinct routes to the same node means a cycle.
            return true;
        }
        if (hasCycleUndirected(neighbour, node, adjacency, visited)) return true;
    }
    return false;
}

static boolean graphHasCycleUndirected(int n, List<List<Integer>> adjacency) {
    boolean[] visited = new boolean[n];
    for (int start = 0; start < n; ++start) {
        // The graph may be disconnected, so start a DFS in every component.
        if (!visited[start] && hasCycleUndirected(start, -1, adjacency, visited)) return true;
    }
    return false;
}
```

**Invariant:** `visited[x] == true` means x has been entered by some DFS and will never be
entered again. So any second arrival at a visited node is along a non-tree edge.

**Why the parent must be ignored.** An undirected edge `u—v` is stored as `v` in
`adjacency[u]` and `u` in `adjacency[v]`. Standing at `v` you see `u`, and `u` is visited. That
is the same edge, not a second route. Skipping the parent removes exactly that false positive.

**Why this breaks for directed graphs.** There is no stored-twice problem, so the parent skip
is pointless, and worse, `visited[x] == true` no longer implies a cycle. Take `1 -> 3`,
`2 -> 3`: DFS from 1 visits 3, DFS from 2 sees 3 visited, yet that is two paths converging.
A directed graph needs to know whether the revisited node is still **on the current recursion
stack**, which `visited` alone cannot say.

**One more trap:** skipping "the parent node" is wrong with parallel edges — two distinct edges
between `u` and `v` *are* a 2-cycle. If multi-edges are allowed, skip the parent **edge id**.

### 2.2 Directed: DFS with `visited` plus `pathVisited`

```java
static boolean hasCycleDirected(int node, List<List<Integer>> adjacency,
                                boolean[] visited, boolean[] pathVisited) {
    visited[node] = true;
    pathVisited[node] = true;          // node is now on the current recursion path

    for (int neighbour : adjacency.get(node)) {
        if (!visited[neighbour]) {
            if (hasCycleDirected(neighbour, adjacency, visited, pathVisited)) return true;
        } else if (pathVisited[neighbour]) {
            // Visited AND still on the path we are standing on.
            // That is a back edge, so we can walk from neighbour back to node. Cycle.
            return true;
        }
        // else: visited but not on this path. A finished branch. Safe.
    }

    pathVisited[node] = false;         // leaving node, so it is no longer on the path
    return false;
}
```

**Two arrays, two different facts:**

- `visited[x]` — "x has been explored at some point". Never reset. Keeps the run `O(V+E)`
  because no node is expanded twice.
- `pathVisited[x]` — "x is an ancestor of where I am standing right now". Reset on the way out.
  This is what turns a revisit into a cycle claim.

**Why `pathVisited` must be reset on backtrack.** Without the reset, a node that merely
finished earlier would still look like an ancestor. The diamond `1->2, 1->3, 2->4, 3->4` has no
cycle, but the second arrival at 4 (via 3) would see `pathVisited[4]` still true from the
branch through 2, and you would report a cycle that does not exist.

**Colour form (identical, one array):** `0` white unvisited, `1` grey on path, `2` black
finished. Grey is a cycle, black is fine. Use this when you also want to memoise a per-node
answer, as in LC 802 and LC 1059.

### 2.3 Kahn's algorithm as a cycle detector

```java
static boolean hasCycleKahn(int n, List<List<Integer>> adjacency) {
    int[] indegree = new int[n];
    for (int node = 0; node < n; ++node)
        for (int neighbour : adjacency.get(node)) ++indegree[neighbour];

    ArrayDeque<Integer> ready = new ArrayDeque<>();
    for (int node = 0; node < n; ++node)
        if (indegree[node] == 0) ready.add(node);

    int processed = 0;
    while (!ready.isEmpty()) {
        int node = ready.poll();
        ++processed;
        for (int neighbour : adjacency.get(node))
            if (--indegree[neighbour] == 0) ready.add(neighbour);
    }

    // Every node that got out of the queue had all its prerequisites removed first.
    // A node stuck inside a cycle can never reach indegree 0, so it never enters the queue.
    return processed < n;
}
```

**Invariant:** a node enters the queue only when every incoming edge has been deleted. On a
cycle `a -> b -> a`, deleting the edge into `a` requires processing `b`, and processing `b`
requires deleting the edge into `b`, which requires processing `a`. Neither can go first, so
both stay. `processed < n` is therefore exactly "some node is trapped in a cycle or is
downstream-inside one".

**Pick Kahn over DFS when:** recursion depth would blow the stack (`V` up to 10^5 chains), or
you also want the topological order, or you want the answer without a recursive helper.

### 2.4 DSU: the union that fails

```java
static class DisjointSet {
    int[] parent, size;

    DisjointSet(int n) {
        parent = new int[n + 1];
        size = new int[n + 1];
        Arrays.fill(size, 1);
        for (int node = 0; node <= n; ++node) parent[node] = node;
    }

    int findRoot(int node) {
        if (parent[node] == node) return node;
        return parent[node] = findRoot(parent[node]);   // path compression
    }

    // Returns false if the two nodes were ALREADY in the same set,
    // which means this edge closes a cycle.
    boolean unite(int first, int second) {
        int rootFirst = findRoot(first), rootSecond = findRoot(second);
        if (rootFirst == rootSecond) return false;
        if (size[rootFirst] < size[rootSecond]) { int tmp = rootFirst; rootFirst = rootSecond; rootSecond = tmp; }
        parent[rootSecond] = rootFirst;
        size[rootFirst] += size[rootSecond];
        return true;
    }
}
```

**Invariant:** two nodes share a root exactly when a path already connects them. Adding an
edge between them creates a second route, hence a cycle.

**Only for undirected graphs.** DSU tracks connectivity, which is symmetric. Direction is
invisible to it, which is why LC 685 needs an extra case split on top of DSU.

Time: `O(E α(V))`, effectively `O(E)`.

### 2.5 Floyd tortoise and hare, with the phase-2 proof

Use when the graph is an implicit sequence: one start, one forced next step, and you only
have `O(1)` space.

```java
// Phase 1: find any meeting point inside the cycle.
// Phase 2: turn that meeting point into the cycle entry.
static ListNode detectCycleEntry(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;

    while (fast != null && fast.next != null) {
        slow = slow.next;               // one step
        fast = fast.next.next;          // two steps

        if (slow == fast) {             // they met, so a cycle exists
            slow = head;                // reset ONE pointer to the start
            while (slow != fast) {      // now both move one step at a time
                slow = slow.next;
                fast = fast.next;
            }
            return slow;                // this is the cycle entry
        }
    }
    return null;                        // fast fell off the end, no cycle
}
```

**Phase 1: why they must meet.** Once both pointers are inside the cycle, the gap from fast
to slow measured forward around the cycle shrinks by exactly 1 every step, because fast
gains 2 and slow gains 1. A non-negative integer gap that drops by 1 each step reaches 0
within `L` steps, where `L` is the cycle length. So a meeting is guaranteed.

Step size 2 matters. With step size 3 the gap changes by 2 per step and can skip over 0 when
`L` is even, so they can circle forever without landing on the same node.

**Phase 2: why resetting one pointer to the head lands on the entry.**

Set up three quantities:

- `a` = number of steps from `head` to the cycle entry.
- `L` = cycle length.
- `b` = number of steps from the entry forward to the meeting point, so `0 <= b < L`.

When they meet, slow has walked `a + b` steps. Fast has walked `2(a + b)` steps. Fast walked
the same route plus some whole number of extra loops, so:

```
2(a + b) - (a + b) = k·L        for some integer k >= 1
      => a + b     = k·L
      => a         = k·L - b
```

Read that as a congruence: `a ≡ -b (mod L)`, or equivalently `a + b ≡ 0 (mod L)`.

Now reset `slow` to `head` and advance both by 1 per step, `a` steps in total.

- `slow` walked `a` steps from the head, so it is standing on the **entry**.
- `fast` started `b` steps into the cycle and walked `a` more, so it sits at offset
  `b + a = k·L` measured from the entry. `k·L mod L = 0`, so it is standing on the **entry**
  too.

They are on the same node, and that node is the entry. They cannot meet earlier than that:
before `slow` enters the cycle it is outside the cycle, and `fast` is always inside, so the
first possible equality is at step `a`.

**Where it degenerates.** If `a == 0` the whole list is one cycle. Then `b = 0` too and both
pointers already sit on the head, so the loop body never runs and the head is returned. That
is correct.

### 2.6 Functional graph: the timestamp walk

When out-degree ≤ 1, DFS is overkill. Stamp each node with a global clock as you walk. If
you walk into a node stamped **during the current walk**, the stamps themselves give you the
cycle length for free.

```java
// edges[node] = the single successor, or -1 for none.
static int longestCycleFunctional(int[] edges) {
    final int n = edges.length;
    int[] visitTime = new int[n];     // 0 means never stamped
    int clock = 1;
    int best = -1;

    for (int start = 0; start < n; ++start) {
        if (visitTime[start] != 0) continue;      // an earlier walk already covered it

        final int walkStartClock = clock;         // where THIS walk began
        int node = start;

        while (node != -1 && visitTime[node] == 0) {
            visitTime[node] = clock++;
            node = edges[node];
        }

        // We stopped for one of three reasons.
        if (node == -1) continue;                       // fell off the end, no cycle here
        if (visitTime[node] < walkStartClock) continue;  // ran into an OLD walk, cycle already counted

        // visitTime[node] >= walkStartClock, so we re-entered a node stamped in this walk.
        // Cycle nodes carry stamps visitTime[node] .. clock-1, so the count is the difference.
        best = Math.max(best, clock - visitTime[node]);
    }
    return best;
}
```

**Invariant:** stamps assigned during one walk are strictly increasing and form a contiguous
block starting at `walkStartClock`. So `visitTime[node] >= walkStartClock` is the exact test
for "this node belongs to the walk I am on right now", which is the only case that means a
cycle. A stamp older than `walkStartClock` means we joined a path explored before, whose
cycles were already measured.

Every node is stamped at most once, so the total work over all starts is `O(V)`. Space `O(V)`.

---

## 3. Variants from the assigned problems

### 3.1 LC 684 — Redundant Connection (undirected, which edge?)

`n` nodes, `n` edges, undirected, guaranteed to be a tree plus one extra edge. Return the
edge to delete. If several answers exist, return the one that appears last in the input.

Process edges in input order with DSU. The first `unite` that fails is the edge that closed
the cycle. Because we scan left to right, the failing edge is the last-appearing edge of that
cycle, which is exactly what the problem wants.

```java
class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        DisjointSet disjointSet = new DisjointSet(edges.length);

        for (int[] edge : edges) {
            // unite returns false when both ends already share a root,
            // which means a path between them exists and this edge is the extra one.
            if (!disjointSet.unite(edge[0], edge[1])) return edge;
        }
        return new int[0];    // guaranteed unreachable by the constraints
    }
}
```

Time `O(E α(V))`. Space `O(V)`.

**Trap:** a DFS solution also finds a cycle, but recovering "the last edge in input order"
from a DFS is fiddly. DSU gives it for free by construction.

### 3.2 LC 685 — Redundant Connection II (directed, full case analysis)

Same shape, now directed: the input was a rooted tree with all edges pointing away from the
root, then one extra directed edge was added. Remove one edge so a rooted tree remains.

Adding one directed edge can break the tree in two different ways, and they can happen at
the same time.

**Case A — a node gains a second parent, no cycle.**
Example `[[1,2],[1,3],[2,3]]`. Node 3 has parents 1 and 2. There is no cycle. Either of the
two edges into 3 could be removed, so the answer is the later one in the input, `[2,3]`.

**Case B — a cycle appears, every indegree still ≤ 1.**
Example `[[1,2],[2,3],[3,1]]`. Every node has exactly one parent, so no node has two. The
defect is the cycle. Any cycle edge would break it, so return the last one seen, which is
what DSU's first failure yields.

**Case C — both at once.**
Example `[[2,1],[3,1],[4,2],[1,4]]`. Node 1 has parents 2 and 3. There is also a cycle
`1 -> 4 -> 2 -> 1`. Removing the later edge into 1 (`[3,1]`) leaves the cycle intact, so it
is not the answer. Removing the earlier edge into 1 (`[2,1]`) kills the two-parent problem
and the cycle simultaneously, because `[2,1]` is itself a cycle edge.

**The rule that covers all three.** Find the two-parent suspects if they exist: `firstEdge`
(earlier in input) and `secondEdge` (later). Rebuild with DSU while skipping `secondEdge`.

- No two-parent node at all → the first DSU failure is the answer (Case B).
- `secondEdge` exists and the rebuild succeeds → removing `secondEdge` was enough, return it
  (Case A).
- `secondEdge` exists and the rebuild still hits a cycle → `secondEdge` was innocent, the
  cycle runs through `firstEdge`, return `firstEdge` (Case C).

```java
class Solution {
    public int[] findRedundantDirectedConnection(int[][] edges) {
        final int n = edges.length;
        int[] parentOf = new int[n + 1];          // parentOf[child] = the FIRST parent seen
        int[] firstEdge = null, secondEdge = null;   // the two edges into a two-parent node

        // Pass 1: look for a node with two incoming edges.
        for (int[] edge : edges) {
            int from = edge[0], to = edge[1];
            if (parentOf[to] == 0) {
                parentOf[to] = from;
            } else {
                firstEdge = new int[]{parentOf[to], to};  // seen earlier in the input
                secondEdge = new int[]{from, to};         // seen later in the input
            }
        }

        // Pass 2: build the graph again, pretending secondEdge does not exist.
        DisjointSet disjointSet = new DisjointSet(n);
        for (int[] edge : edges) {
            if (secondEdge != null && Arrays.equals(edge, secondEdge)) continue;

            if (!disjointSet.unite(edge[0], edge[1])) {
                // A cycle survived without secondEdge.
                // No two-parent node => this edge is simply the cycle closer.
                // A two-parent node exists => secondEdge was innocent, blame firstEdge.
                return firstEdge == null ? edge : firstEdge;
            }
        }

        // No cycle once secondEdge was dropped, so secondEdge was the culprit.
        return secondEdge;
    }
}
```

Time `O(V α(V))` (`E == V`). Space `O(V)`.

**Traps:**
- Only one node can ever have two parents here, because only one edge was added. That is why
  a single `firstEdge` / `secondEdge` pair is enough.
- The DSU here is on the **undirected** version of the edges. Direction is handled entirely by
  the two-parent pass. Mixing the two is what makes people write four nested conditions.
- Do not return `firstEdge` just because a two-parent node exists. Removing the later edge is
  preferred; `firstEdge` is only forced when a cycle proves the later edge is not on it.

### 3.3 LC 802 — Find Eventual Safe States (which nodes reach a cycle?)

A node is **safe** if every path leaving it ends at a terminal node (out-degree 0). Return
all safe nodes, sorted.

The question is not "is there a cycle" but "which nodes can reach one". A node is unsafe
exactly when some path from it enters a cycle.

**Method 1: reverse the graph and topo-peel.** Terminals are safe by definition. A node is
safe once **all** its successors are safe. That is a Kahn peel where the counter is out-degree
instead of indegree, and edges are followed backwards to notify predecessors. Full code and a
dry run are in §5.2.

**Method 2: DFS with three colours, memoised.**

`0` unvisited, `1` on the current path, `2` proven safe. Hitting colour `1` means a cycle on
this path, so the node is unsafe. Colour `2` is a cached "yes".

```java
class Solution {
    public List<Integer> eventualSafeNodes(int[][] graph) {
        final int n = graph.length;
        int[] colour = new int[n];
        List<Integer> answer = new ArrayList<>();
        for (int node = 0; node < n; ++node)
            if (isSafe(node, graph, colour)) answer.add(node);
        return answer;
    }

    private boolean isSafe(int node, int[][] graph, int[] colour) {
        if (colour[node] == 1) return false;    // back edge: node sits on a cycle
        if (colour[node] == 2) return true;     // already resolved

        colour[node] = 1;                       // on the current path
        for (int next : graph[node])
            if (!isSafe(next, graph, colour)) return false;   // one bad path is enough

        colour[node] = 2;                       // every path from here terminates
        return true;
    }
}
```

Both are `O(V+E)` time and `O(V+E)` space. The two are genuinely equivalent: colour-2 nodes
are exactly the nodes the reverse peel dequeues.

**Trap:** a node not on a cycle can still be unsafe. `5 -> 6`, `6 -> 6` makes 5 unsafe even
though 5 itself is on no cycle. Detecting cycle membership only is the common wrong answer.

### 3.4 LC 2127 — Maximum Employees to Be Invited to a Meeting (functional graph, hard)

Every employee has exactly one `favorite`, so the graph is functional: `n` nodes, `n` edges,
out-degree exactly 1. Seat people at one round table so each invited person sits directly
next to their favourite. Maximise the number invited.

**Structure of a functional graph.** Follow the forced edges from anywhere and you must
eventually repeat a node. So every component is one cycle with trees hanging off it, all
pointing inward toward the cycle.

**What can be seated:**

1. A cycle of length `>= 3` must fill a whole table by itself. You cannot attach a chain to
   it, because inserting an extra person between two cycle members breaks their adjacency.
   Only one such cycle can be used, so the candidate is the **longest** cycle of length ≥ 3.
2. A cycle of length exactly 2 is a mutual pair, `a` likes `b` and `b` likes `a`. Sit `a` and
   `b` next to each other and you may extend outward on both sides: a chain into `a` on one
   side, a chain into `b` on the other. Every person in a chain sits next to their favourite,
   who is the next person toward the pair.
3. All the extended mutual pairs can share the **same** table, laid end to end around it. So
   they **add up**.

Answer = `max(longest cycle of length >= 3, sum over mutual pairs of (chain into a + chain into b))`.

**Getting the chain lengths.** Kahn-peel the graph. A node that reaches indegree 0 is not on
a cycle, so it is a tree node. While peeling `person`, push its depth forward with
`depth[favorite[person]] = max(depth[favorite[person]], depth[person] + 1)`. What survives the
peel is exactly the set of cycle nodes. Full code and a dry run are in §5.3. `O(n)` time and
space.

**Traps:**
- Forgetting that mutual pairs combine. Taking only the best pair is wrong when several exist.
- Trying to attach a chain to a length-3 cycle. Say out loud that it is impossible; that is the
  insight the interviewer is listening for.
- `depth` initialised to `1`, not `0`, because a cycle node counts itself.

### 3.5 LC 2360 — Longest Cycle in a Graph

This is exactly the timestamp walk from §2.6, with `edges[i]` as the single successor or `-1`.
Wrap that function body in `class Solution { public int longestCycle(int[] edges) ... }`
and it is the accepted submission. `O(n)` time, `O(n)` space.

**Trap:** without `walkStartClock`, running into a node stamped by an earlier walk would be
mistaken for a cycle and `clock - visitTime[node]` would be a meaningless number. This is the
single line people drop.

### 3.6 LC 1059 — All Paths from Source Lead to Destination

Return true when every path from `source` ends at `destination`, `destination` has no
outgoing edges, and no path from `source` runs forever.

Two failure modes, both handled by one three-colour DFS:

- a dead end that is not `destination` → false;
- a node reached while already on the current path → an infinite walk → false.

```java
class Solution {
    public boolean leadsToDestination(int n, int[][] edges, int source, int destination) {
        List<List<Integer>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int[] edge : edges) adjacency.get(edge[0]).add(edge[1]);

        // The destination must be a true sink, otherwise a path can leave it.
        if (!adjacency.get(destination).isEmpty()) return false;

        int[] colour = new int[n];      // 0 unvisited, 1 on path, 2 proven good
        return allPathsEnd(source, destination, adjacency, colour);
    }

    private boolean allPathsEnd(int node, int destination,
                                List<List<Integer>> adjacency, int[] colour) {
        if (colour[node] == 1) return false;    // back edge, so this path never terminates
        if (colour[node] == 2) return true;     // already proven good, reuse it

        if (adjacency.get(node).isEmpty()) return node == destination;   // dead end

        colour[node] = 1;
        for (int next : adjacency.get(node))
            if (!allPathsEnd(next, destination, adjacency, colour)) return false;
        colour[node] = 2;
        return true;
    }
}
```

Time `O(V+E)`, space `O(V+E)`.

**Traps:**
- A self-loop on `destination` makes `adjacency[destination]` non-empty, so the early return
  catches it.
- `source == destination` with no outgoing edges → true. With outgoing edges → the sink check
  fails → false. Both correct without extra code.
- Memoising with colour `2` is what keeps it linear. Without it, a wide DAG re-explores
  exponentially many paths.

### 3.7 LC 1361 — Validate Binary Tree Nodes

`leftChild[i]` and `rightChild[i]` describe the children of node `i`, or `-1`. Decide whether
the whole thing is one binary tree.

Four conditions, and all four are needed:

1. every node has indegree ≤ 1 (no node is the child of two parents);
2. exactly one node has indegree 0 (the root);
3. every node is reachable from that root;
4. no cycle.

Conditions 1 and 2 together force the edge count to `n-1`: the `n-1` non-root nodes have
indegree exactly 1. With `n-1` edges, reachability from the root already implies acyclicity,
so checking 1, 2, 3 is enough.

```java
class Solution {
    public boolean validateBinaryTreeNodes(int n, int[] leftChild, int[] rightChild) {
        int[] indegree = new int[n];

        for (int node = 0; node < n; ++node) {
            for (int child : new int[]{leftChild[node], rightChild[node]}) {
                if (child == -1) continue;
                if (++indegree[child] > 1) return false;   // two parents, not a tree
            }
        }

        int root = -1;
        for (int node = 0; node < n; ++node) {
            if (indegree[node] == 0) {
                if (root != -1) return false;              // two roots, so it is a forest
                root = node;
            }
        }
        if (root == -1) return false;                      // no root, so every node is on a cycle

        // Walk down from the root. Reaching all n nodes with n-1 edges proves a single tree.
        int reached = 0;
        ArrayDeque<Integer> pending = new ArrayDeque<>();
        pending.push(root);
        while (!pending.isEmpty()) {
            int node = pending.pop();
            ++reached;
            if (leftChild[node] != -1) pending.push(leftChild[node]);
            if (rightChild[node] != -1) pending.push(rightChild[node]);
        }
        return reached == n;
    }
}
```

Time `O(n)`, space `O(n)`.

**Trap:** "exactly one indegree-0 node" alone is not enough. Take a proper tree sitting
beside a separate 2-cycle: every cycle node has indegree 1, the tree root has indegree 0, so
the root count is 1 and yet the graph is invalid. The reachability count is what rejects it.

### 3.8 LC 261 — Graph Valid Tree

`n` nodes and an undirected edge list. Valid tree = connected and acyclic.

Count first. A tree on `n` nodes has exactly `n-1` edges. Given `n-1` edges, connected and
acyclic are the same condition, so you only have to check one.

```java
class Solution {
    public boolean validTree(int n, int[][] edges) {
        // Too few edges cannot connect; too many must contain a cycle.
        if (edges.length != n - 1) return false;

        DisjointSet disjointSet = new DisjointSet(n - 1);   // node ids are 0..n-1
        for (int[] edge : edges) {
            // A failing unite means both ends were already connected, so this edge
            // makes a cycle. With exactly n-1 edges that also means it is disconnected.
            if (!disjointSet.unite(edge[0], edge[1])) return false;
        }
        return true;
    }
}
```

Time `O(E α(V))`, space `O(V)`.

**Trap:** checking only "no cycle" without the edge count accepts a forest. Checking only
"connected" without the count accepts a graph with extra edges. Do both, or do the count plus
one of them.

### 3.9 LC 141 / 142 / 202 / 287 — the Floyd family

All four are the same machine on different inputs. The mapping "what is the next state" is
the only thing that changes.

| Problem | Node | Next state | Cycle means |
|---|---|---|---|
| 141 Linked List Cycle | list node | `node.next` | the list loops |
| 142 Linked List Cycle II | list node | `node.next` | entry node is the answer |
| 202 Happy Number | an integer | sum of squares of its digits | the number is not happy |
| 287 Find the Duplicate Number | an **index** | `nums[index]` | the entry value is the duplicate |

**LC 141 — existence only.**

```java
class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode slow = head;
        ListNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) return true;   // gap shrank to zero, so a cycle exists
        }
        return false;                        // fast ran off the end
    }
}
```

**LC 142 — entry node.** The code in §2.5, unchanged.

**LC 202 — happy number.** The sequence is `x -> sumOfSquaredDigits(x)`. It never escapes to
infinity because a 4-digit or longer number always shrinks, so it must eventually cycle.
Reaching 1 means a self-loop at 1, which is the "happy" case.

```java
class Solution {
    public boolean isHappy(int number) {
        int slow = number;
        int fast = next(number);

        // Stop when they meet. Meeting at 1 means happy, anywhere else means a real cycle.
        while (fast != 1 && slow != fast) {
            slow = next(slow);
            fast = next(next(fast));
        }
        return fast == 1;
    }

    private int next(int value) {
        int total = 0;
        while (value > 0) {
            int digit = value % 10;
            total += digit * digit;
            value /= 10;
        }
        return total;
    }
}
```

**LC 287 — the array as a functional graph.** `nums` has `n+1` entries with values in
`[1, n]`. Define the edge `index -> nums[index]`. Every index `0..n` has exactly one outgoing
edge, so this is a functional graph and every walk must cycle.

Two facts make it work:

- Values are at least 1, so **no edge ever points at index 0**. Index 0 has indegree 0, which
  means starting at index 0 puts you strictly outside the cycle, so `a >= 1`.
- A duplicated value `v` is stored at two different indices, so node `v` has indegree ≥ 2. That
  is the only way a walk can be entered from two directions, so `v` is the cycle entry.

The entry node's *label* is the duplicate, which is why the answer is the pointer value and not
a position. Full code, edge cases and a dry run are in §5.1.

### 3.10 LC 1559 — Detect Cycles in 2D Grid

Find a cycle of length ≥ 4 made of one repeated letter, moving in 4 directions.

DFS carrying the **parent cell**, not a parent index. The letter filter restricts the walk to
one component.

```java
class Solution {
    public boolean containsCycle(char[][] grid) {
        final int rows = grid.length, cols = grid[0].length;
        boolean[][] visited = new boolean[rows][cols];

        for (int row = 0; row < rows; ++row)
            for (int col = 0; col < cols; ++col)
                if (!visited[row][col] &&
                    dfs(grid, visited, row, col, -1, -1, grid[row][col]))
                    return true;
        return false;
    }

    private boolean dfs(char[][] grid, boolean[][] visited,
                        int row, int col, int parentRow, int parentCol, char letter) {
        visited[row][col] = true;

        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        for (int direction = 0; direction < 4; ++direction) {
            final int nextRow = row + rowStep[direction];
            final int nextCol = col + colStep[direction];

            if (nextRow < 0 || nextRow >= grid.length) continue;
            if (nextCol < 0 || nextCol >= grid[0].length) continue;
            if (grid[nextRow][nextCol] != letter) continue;            // different component

            // Skip exactly the cell we came from. Any OTHER visited cell is a second route.
            if (nextRow == parentRow && nextCol == parentCol) continue;

            if (visited[nextRow][nextCol]) return true;

            if (dfs(grid, visited, nextRow, nextCol, row, col, letter)) return true;
        }
        return false;
    }
}
```

Time `O(rows · cols)` because each cell is entered once. Space `O(rows · cols)` for `visited`
and the recursion stack.

**Why "length ≥ 4" needs no check.** The 4-neighbour grid graph is bipartite: colour cell
`(row, col)` by the parity of `row + col`, and every edge joins opposite colours. A bipartite
graph has no odd cycles, so no cycle of length 3. Length 2 would mean going back along the
same edge, which the parent skip forbids. The smallest possible cycle is therefore 4, and any
cycle the DFS reports already satisfies the constraint.

**Trap:** tracking the parent as a direction index instead of a cell also works, but only if
you compare against the *opposite* direction. Tracking the cell is harder to get wrong.

### 3.11 LC 2359 — Minimum Fuel Cost / Closest Node to Two Nodes

Functional graph again. Find the node minimising `max(distance from node1, distance from node2)`,
tie-broken by smallest index, or `-1`.

Each start has exactly one forced walk, so a plain walk gives every reachable distance in
`O(n)`. The `distance[node] == -1` guard is what stops the walk when it loops.

```java
class Solution {
    public int closestMeetingNode(int[] edges, int node1, int node2) {
        final int[] distanceFromFirst = walk(edges, node1);
        final int[] distanceFromSecond = walk(edges, node2);

        final int n = edges.length;
        int best = -1;
        int bestMeetingTime = Integer.MAX_VALUE;

        // Ascending scan with a strict '<' keeps the smallest index on ties.
        for (int node = 0; node < n; ++node) {
            if (distanceFromFirst[node] == -1) continue;     // unreachable from node1
            if (distanceFromSecond[node] == -1) continue;    // unreachable from node2

            final int meetingTime = Math.max(distanceFromFirst[node], distanceFromSecond[node]);
            if (meetingTime < bestMeetingTime) {
                bestMeetingTime = meetingTime;
                best = node;
            }
        }
        return best;
    }

    // distance[node] = steps from start, or -1 if never reached.
    private int[] walk(int[] edges, int start) {
        int[] distance = new int[edges.length];
        Arrays.fill(distance, -1);
        int node = start;
        int steps = 0;
        while (node != -1 && distance[node] == -1) {
            distance[node] = steps++;
            node = edges[node];
        }
        return distance;
    }
}
```

Time `O(n)`, space `O(n)`.

**Traps:**
- BFS would also be correct but is wasted work; out-degree 1 means there is nothing to
  branch over.
- `max`, not sum. Both people move at the same time, so the meeting time is the later arrival.
- Without the `distance[node] == -1` stop, the walk loops forever once it enters the cycle.

---

## 4. Follow-up ladder

These are the pivots an interviewer reaches for once the base problem is solved. Most have no
assigned LeetCode number. Know the approach and the complexity so you can answer in speech.

### 4.1 Count the number of independent cycles

For an undirected graph, the number of independent cycles (the cycle space dimension, also
called the circuit rank) is:

```
cycles = E - V + C          where C is the number of connected components
```

Reason: a spanning forest uses `V - C` edges and has no cycle. Every remaining edge closes
exactly one new independent cycle.

```java
static int independentCycleCount(int n, int[][] edges) {
    DisjointSet disjointSet = new DisjointSet(n - 1);
    for (int[] edge : edges) disjointSet.unite(edge[0], edge[1]);

    int components = 0;
    for (int node = 0; node < n; ++node)
        if (disjointSet.findRoot(node) == node) ++components;

    return edges.length - n + components;
}
```

Time `O(E α(V))`.

**Say clearly what this is not.** It is not the number of distinct cycles as sets of edges.
`K4` has 3 independent cycles but 7 distinct cycles. Counting all simple cycles is
`#P`-complete.

### 4.2 Shortest cycle (girth), undirected unweighted

BFS from every node. During BFS, a **non-tree edge** `(node, neighbour)` where both ends are
already discovered closes a cycle of length `distance[node] + distance[neighbour] + 1`. Take
the minimum over every source.

```java
// Returns the girth, or -1 if the graph is acyclic.
static int girth(int n, List<List<Integer>> adjacency) {
    int best = Integer.MAX_VALUE;

    for (int source = 0; source < n; ++source) {
        int[] distance = new int[n];
        int[] parent = new int[n];
        Arrays.fill(distance, -1);
        Arrays.fill(parent, -1);
        ArrayDeque<Integer> ready = new ArrayDeque<>();

        distance[source] = 0;
        ready.add(source);

        while (!ready.isEmpty()) {
            int node = ready.poll();

            for (int neighbour : adjacency.get(node)) {
                if (distance[neighbour] == -1) {
                    distance[neighbour] = distance[node] + 1;
                    parent[neighbour] = node;
                    ready.add(neighbour);
                } else if (neighbour != parent[node]) {
                    // Both ends already have distances and this is not the edge we
                    // arrived on, so the two BFS paths plus this edge form a cycle.
                    best = Math.min(best, distance[node] + distance[neighbour] + 1);
                }
            }
        }
    }
    return best == Integer.MAX_VALUE ? -1 : best;
}
```

Time `O(V · (V + E))`. Space `O(V)`.

**Why the minimum over all sources is exact.** Let `C` be a shortest cycle and let `x` be any
node on it. Because `C` is shortest, the two arcs of `C` from `x` are themselves shortest
paths in the graph, so BFS from `x` measures them exactly and the non-tree edge at the far
side reports `|C|`. For a source *off* the cycle the formula can overestimate, which is why
you must not stop after one source.

With multi-edges, replace the parent-node guard with a parent-**edge-id** guard, otherwise a
genuine 2-cycle is missed.

### 4.3 Shortest cycle through a given edge

Given edge `(u, v)`: delete it, find the shortest path from `v` to `u` in what remains, then
add 1 for the deleted edge.

- unweighted → BFS, `O(V + E)`.
- non-negative weights → Dijkstra, `O(E log V)`.
- no `v -> u` path after deletion → the edge lies on no cycle (it is a bridge).

Same idea for a shortest cycle through a given **node** `k`: delete `k`, then for each pair of
its neighbours find the shortest path between them and add 2. Cheaper version: BFS from `k` in
the graph with `k` split into `k_out` and `k_in`.

### 4.4 Longest cycle in a general directed graph

**This is NP-hard.** A Hamiltonian cycle is a longest cycle covering every node, and deciding
whether one exists is NP-complete, so an efficient exact algorithm would settle P vs NP.

What to say, in this order:

1. "Longest cycle in a general digraph is NP-hard, by reduction from Hamiltonian cycle."
2. "So I want to know what is special about the graph."
   - out-degree ≤ 1 (functional) → `O(V)` timestamp walk (LC 2360).
   - it is a DAG → no cycle at all, answer is 0.
   - `V <= 20` → bitmask DP over `(subset, lastNode)`, `O(2^V · V^2)`.
   - only cycles through one fixed node matter → still exponential in general.
3. "If an approximation is acceptable, I can find the largest SCC and report a long cycle
   inside it, but that is a heuristic, not the optimum."

Never claim a polynomial algorithm. Naming the hardness quickly is the whole point of the
question.

### 4.5 Enumerate all simple cycles

**Johnson's algorithm**, `O((V + E)(c + 1))` where `c` is the number of simple cycles. It
works per strongly connected component with a blocked-set mechanism that prevents re-walking
a node that cannot currently close a cycle. Tarjan's cycle enumeration is the older
alternative.

Say the name, say the output size can be exponential (`(n-1)!/2` cycles in a complete graph),
and say that is why any enumeration is output-sensitive at best.

### 4.6 Negative-weight cycle

Bellman-Ford relaxes all `E` edges `V - 1` times. If a `V`-th pass still improves some
distance, a negative cycle is reachable from the source.

```java
// Returns true if a negative cycle is reachable from 'source'.
static boolean hasNegativeCycle(int n, int[][] edges, int source) {
    final long INF = (long) 1e18;
    long[] distance = new long[n];
    Arrays.fill(distance, INF);
    distance[source] = 0;

    // V-1 rounds are enough for every shortest path without a negative cycle,
    // because a simple path uses at most V-1 edges.
    for (int round = 0; round < n - 1; ++round)
        for (int[] edge : edges) {
            int from = edge[0], to = edge[1], weight = edge[2];
            if (distance[from] != INF && distance[from] + weight < distance[to])
                distance[to] = distance[from] + weight;
        }

    // A V-th round that still improves something proves no finite shortest path exists.
    for (int[] edge : edges) {
        int from = edge[0], to = edge[1], weight = edge[2];
        if (distance[from] != INF && distance[from] + weight < distance[to]) return true;
    }
    return false;
}
```

Time `O(V · E)`. To catch a negative cycle **anywhere**, not just reachable from one source,
initialise every distance to 0 instead of using a single source. To recover the cycle itself,
keep a `parent[]` array, walk back `V` steps from the node that improved (guaranteeing you are
inside the cycle), then walk the cycle.

Floyd-Warshall alternative: a negative cycle exists iff some `distance[node][node] < 0` after
the triple loop, `O(V^3)`.

### 4.7 Is a given node on a cycle?

Run Tarjan or Kosaraju for strongly connected components. Node `k` lies on a cycle exactly
when its SCC has size > 1, or when `k` has a self-loop. `O(V + E)`.

For undirected graphs the equivalent test is: `k` is on a cycle iff `k` is not a node of a
tree component, which you get by repeatedly peeling degree-1 nodes and checking whether `k`
survived.

### 4.8 Two more that come up

- **Remove the minimum number of edges to make a digraph acyclic** (minimum feedback arc set):
  NP-hard. Say it, then note that a topological-order heuristic gives a 2-approximation-ish
  practical answer.
- **Detect a cycle in a graph arriving as a stream of edges**, undirected: DSU handles it
  online in `O(α)` per edge. Directed: there is no online DSU equivalent, so you either
  maintain a topological order incrementally or re-run DFS.

---

## 5. Worked examples

### 5.1 Duplicate order id in a read-only ledger · LC 287 — Find the Duplicate Number

**The problem (as an interviewer would say it)**
An order-processing system writes one entry per shipment into a fixed-size ledger. The ledger
has `n + 1` slots and every entry holds an order id between 1 and `n`. A bug caused one order
id to be written twice. The ledger is mapped read-only, so you cannot modify it, and the box
has almost no spare memory. Find the repeated order id.

**Input / Output**
- Input: `nums`, length `n + 1`, every value in `[1, n]`
- Output: the one value that appears more than once
- Constraints: `1 <= n <= 100000`; you must not modify `nums`; use `O(1)` extra space

**Example**
```
Input:  nums = [3,1,3,4,2]
Output: 3
Why:    the value 3 sits at index 0 and index 2.
```

**How to recognise it (under 2 minutes)**
- "values are between 1 and n, array length n+1" → values are legal indices, so `index -> nums[index]` is a graph.
- "cannot modify the array" → sorting and in-place marking are both banned.
- "O(1) extra space" → a hash set is banned too, so this is a pointer trick.
- Every index has exactly one outgoing edge → functional graph → every walk must cycle.

**The idea in plain words**
Treat each index as a node with a single outgoing edge to `nums[index]`. Start walking at
index 0. Values are at least 1, so no edge ever lands on index 0, which means index 0 is
outside any cycle. The walk therefore runs down a tail and then loops forever.

Now ask which node the loop is entered at. A node is entered from two directions only if two
indices hold the same value. Exactly one value is duplicated, so the cycle entry is the
duplicated value. Finding a cycle entry with `O(1)` space is Floyd's job.

*Key insight:* the answer is the **label** of the entry node, not a position. The mapping is
`index -> value`, so the node you stop on already *is* the duplicated value.

**Brute force and the repeated work**
The obvious answer compares every pair, `O(n^2)`, re-scanning the whole suffix per element. A
hash set fixes the time to `O(n)` but adds `O(n)` space; sorting fixes the space but mutates
the array. Floyd removes both costs by noticing the array already encodes a graph and the
duplicate is a structural feature of it.

Worth offering first, because it is easier to explain: binary search on the *value*, counting
how many entries are `<= mid`. That count exceeds `mid` exactly when the duplicate is `<= mid`.
`O(n log n)`, read-only, `O(1)` space. Then present Floyd as the `O(n)` improvement.

**Approach step by step**
1. Set `slow = nums[0]` and `fast = nums[nums[0]]`, so slow has taken one step and fast two.
2. Advance `slow` by one and `fast` by two until they hold the same value.
3. Reset `slow` to `0` (the start index).
4. Advance both by one step until they are equal again.
5. Return that value.

**Complexity**
- Time: `O(n)` because phase 1 finishes within the tail plus one loop, and phase 2 walks the
  tail once.
- Space: `O(1)` because only two integers are kept.

**Edge cases to say out loud**
- `n = 1`, `nums = [1,1]` → phase 1 meets immediately at 1, phase 2 returns 1.
- The duplicate appears more than twice, e.g. `[2,2,2,2,2]` → still one cycle entry, answer 2.
- The duplicate is adjacent, e.g. `[1,1]` → fine, no special case.
- If the values were `[0, n-1]` instead of `[1, n]`, index 0 could be inside the cycle and the
  tail could vanish; the algorithm would break.
- Reading `nums[nums[fast]]` is two dereferences, so both must stay in range. They do, because
  every value is a legal index.

**Java solution**
```java
class Solution {
    public int findDuplicate(int[] nums) {
        // Phase 1. Walk index -> nums[index]. slow moves one step, fast two.
        // They must meet because the walk is forced and finite.
        int slow = nums[0];
        int fast = nums[nums[0]];
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[nums[fast]];
        }

        // Phase 2. Restart one walker at the start index 0.
        // Both now move one step at a time and meet exactly at the cycle entry,
        // whose label is the duplicated value.
        slow = 0;
        while (slow != fast) {
            slow = nums[slow];
            fast = nums[fast];
        }
        return slow;
    }
}
```

**State-wise dry run**
Input: `nums = [3,1,3,4,2]`

The edges are `0->3`, `1->1`, `2->3`, `3->4`, `4->2`. Walking from 0: `0 -> 3 -> 4 -> 2 -> 3 -> 4 -> 2 -> ...`
so the tail is `0` (length `a = 1`) and the cycle is `3 -> 4 -> 2` (length `L = 3`).

Phase 1:

| Step | slow | fast | What happened |
|---|---|---|---|
| init | 3 | 4 | slow took 1 step (0->3), fast took 2 (0->3->4) |
| 1 | 4 | 3 | slow 3->4; fast 4->2->3 |
| 2 | 2 | 2 | slow 4->2; fast 3->4->2. Equal, so a cycle exists |

Meeting point is node 2. Distance from the entry to the meeting point is `b = 2` (entry 3, then
4, then 2). Check the identity: `a + b = 1 + 2 = 3 = 1 · L`. Good.

Phase 2:

| Step | slow | fast | What happened |
|---|---|---|---|
| init | 0 | 2 | slow reset to the start index, fast stays at the meeting point |
| 1 | 3 | 3 | slow 0->3; fast 2->3. Equal at the entry |

Answer: **3**. Phase 2 stopped after exactly `a = 1` step, and the node it stopped on is the
cycle entry, whose label 3 is the duplicated order id.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 141 — Linked List Cycle**: phase 1 only, return whether they met.
- **LC 142 — Linked List Cycle II**: the same two phases on `node.next`.
- **LC 202 — Happy Number**: the next state is the sum of squared digits; meeting at 1 is the
  happy case.
- **LC 2360 — Longest Cycle in a Graph**: same functional-graph view, but timestamps replace
  the two pointers because you need the cycle *length*, not the entry.

---

### 5.2 Which build targets are safe to schedule · LC 802 — Find Eventual Safe States

**The problem (as an interviewer would say it)**
You run a build system. Each target can trigger other targets, listed as directed edges. A
target with no triggers is a leaf build that always finishes. A target is **safe** if every
chain of triggers starting from it is guaranteed to finish, which means it never runs into a
loop of targets triggering each other. Return every safe target in ascending order.

**Input / Output**
- Input: `graph`, where `graph[node]` is the list of nodes `node` points to
- Output: sorted list of all safe nodes
- Constraints: `1 <= n <= 10^4`, total edges up to `4 · 10^4`, no duplicate edges

**Example**
```
Input:  graph = [[1,2],[2,3],[5],[0],[5],[],[]]
Output: [2,4,5,6]
Why:    5 and 6 are terminals. 2 and 4 only reach 5. Nodes 0, 1, 3 all lead into
        the loop 0 -> 1 -> 3 -> 0, so none of them is safe.
```

**How to recognise it (under 2 minutes)**
- "every path from it must terminate" → this is cycle **reachability**, not cycle membership.
- "guaranteed" and "every path" → a node is safe only if all successors are safe, so it is an
  AND over children, not an OR.
- Directed graph plus a per-node yes/no answer → three-colour DFS with memoisation, or a Kahn
  peel on the reversed graph.
- Output must be sorted → either scan nodes ascending at the end, or sort.

**The idea in plain words**
Terminals are safe because they have nowhere to go. Then work backwards: a node becomes safe
the moment every one of its successors is known safe. Anything left over at the end is a node
that either sits on a cycle or feeds into one.

Peeling terminals repeatedly is Kahn's algorithm with out-degree in place of indegree. To
notify a node when one of its successors becomes safe, you need to walk edges backwards, so
build the reversed adjacency.

*Key insight:* a node not on a cycle can still be unsafe. In `4 -> 3` with `3` on a loop,
node 4 is unsafe even though nothing loops through 4. Detecting cycle membership alone is the
common wrong answer.

**Brute force and the repeated work**
The direct reading is: from every node, walk every path and check that each one terminates. That
is exponential on a wide DAG, because a diamond doubles the path count at each level. The
repeated work is re-deciding the same subtree once per incoming path. Caching the verdict per
node collapses it to one visit per edge.

**Approach step by step**
1. Compute `outdegree[node]` for every node and build `reversedAdjacency`.
2. Push every node with `outdegree == 0` into a queue; those are the terminals.
3. Pop a node, mark it safe, and for each predecessor decrement its out-degree.
4. When a predecessor's out-degree reaches 0, all its successors are safe, so push it.
5. Scan nodes in ascending order and collect the safe ones.

**Complexity**
- Time: `O(V + E)` because each node is dequeued once and each reversed edge is examined once.
- Space: `O(V + E)` for the reversed adjacency and the queue.

**Edge cases to say out loud**
- A self-loop `node -> node` → out-degree never reaches 0, so the node is unsafe. Correct.
- No edges at all → every node is a terminal, so every node is safe.
- One big cycle covering all nodes → the queue starts empty and the answer is `[]`.
- A node pointing to both a terminal and a cycle node → unsafe, because "every path" fails.
- Two disjoint components → handled without extra code, since the seeding loop scans all nodes.

**Java solution**
```java
class Solution {
    public List<Integer> eventualSafeNodes(int[][] graph) {
        final int n = graph.length;
        List<List<Integer>> reversedAdjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) reversedAdjacency.add(new ArrayList<>());
        int[] outdegree = new int[n];

        for (int node = 0; node < n; ++node) {
            outdegree[node] = graph[node].length;
            // Reverse every edge so a safe node can notify whoever points at it.
            for (int next : graph[node]) reversedAdjacency.get(next).add(node);
        }

        ArrayDeque<Integer> ready = new ArrayDeque<>();
        for (int node = 0; node < n; ++node)
            if (outdegree[node] == 0) ready.add(node);      // terminals are safe by definition

        boolean[] safe = new boolean[n];
        while (!ready.isEmpty()) {
            int node = ready.poll();
            safe[node] = true;

            for (int predecessor : reversedAdjacency.get(node)) {
                // One more successor of predecessor is now known safe.
                // Hitting zero means ALL of its successors are safe.
                if (--outdegree[predecessor] == 0) ready.add(predecessor);
            }
        }

        List<Integer> answer = new ArrayList<>();
        for (int node = 0; node < n; ++node)
            if (safe[node]) answer.add(node);
        return answer;                                        // built ascending already
    }
}
```

**State-wise dry run**
Input: `graph = [[1,2],[2,3],[5],[0],[5],[],[]]`

Initial out-degrees: `0:2, 1:2, 2:1, 3:1, 4:1, 5:0, 6:0`.
Reversed edges: `1<-0`, `2<-0`, `2<-1`, `3<-1`, `5<-2`, `0<-3`, `5<-4`.

| Step | popped | marked safe | out-degree updates | queue after |
|---|---|---|---|---|
| 0 | — | — | seed terminals 5 and 6 | [5, 6] |
| 1 | 5 | 5 | 2: 1→0 push; 4: 1→0 push | [6, 2, 4] |
| 2 | 6 | 6 | no predecessors | [2, 4] |
| 3 | 2 | 2 | 0: 2→1; 1: 2→1 | [4] |
| 4 | 4 | 4 | no predecessors | [] |
| 5 | — | — | queue empty, stop | [] |

Nodes 0, 1, 3 were never marked. Their out-degrees stalled at `0:1`, `1:1`, `3:1` because each
still waits on a successor inside the loop `0 -> 1 -> 3 -> 0`.

Answer: **[2, 4, 5, 6]**. The peel reached exactly the nodes whose every path bottoms out at a
terminal, and it stalled on the three nodes trapped in the cycle.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 207 / 210 — Course Schedule I and II**: the same Kahn peel on the forward graph;
  `processed < n` is the cycle answer and the pop order is the topological order.
- **LC 1059 — All Paths from Source Lead to Destination**: same three-colour DFS, but the
  terminal must be one specific node.
- **LC 2360 — Longest Cycle in a Graph**: what the peel leaves behind is the cycle region;
  2127 uses exactly that leftover.

---

### 5.3 Seating employees at one round table · LC 2127 — Maximum Employees to Be Invited to a Meeting

**The problem (as an interviewer would say it)**
A company is running one meeting at a single round table. Every employee has named exactly one
favourite colleague, and an employee will only attend if they are seated directly next to that
colleague. The table can be as large as you like, but there is only one of them and it is a
circle. Invite as many employees as possible and return that count.

**Input / Output**
- Input: `favorite`, where `favorite[i]` is the one colleague employee `i` insists on sitting
  next to, and `favorite[i] != i`
- Output: the maximum number of employees that can be seated
- Constraints: `2 <= n <= 10^5`; every employee names exactly one favourite

**Example**
```
Input:  favorite = [1,0,0,1]
Output: 4
Why:    0 and 1 are each other's favourite. Seat them together, then put 2 beside 0
        and 3 beside 1. Reading round the table: 2, 0, 1, 3.
```

**How to recognise it (under 2 minutes)**
- Every node has exactly one outgoing edge → functional graph, so each component is one cycle
  with in-pointing trees attached.
- "sits next to their favourite" on a **circle** → the seating is a cycle in the graph, or a
  path folded around the table.
- "one table" → you are choosing which structures can coexist on the same circle, not just
  finding the largest one.
- `n` up to `10^5` → the answer must be linear, so no per-node BFS.

**The idea in plain words**
Follow the forced edges from any employee and you must repeat someone, so every component is
one cycle with chains feeding into it. Around a circle, each invited person needs their
favourite immediately to their left or right.

A cycle of length 3 or more can be seated as itself: put its members round the table in cycle
order and everyone's favourite is the next seat. You cannot add anybody, because slipping an
extra person into the ring breaks the adjacency of the two they were inserted between. So a big
cycle occupies the whole table alone, and only one of them can be chosen.

A cycle of length exactly 2 is different. `a` and `b` are each other's favourite, so once they
sit side by side both are satisfied and the ring can keep growing outward in both directions.
Anyone whose chain of favourites leads into `a` can queue up on `a`'s side, each person sitting
next to the one they point at. Same on `b`'s side. And because such a block is a path, several
blocks can be laid end to end around the same circle.

*Key insight:* big cycles compete for the whole table, so you take the **maximum**. Mutual
pairs with their chains coexist on one table, so you take the **sum**. The answer is the larger
of the two.

**Brute force and the repeated work**
The naive approach tries every seating order, which is factorial. A better attempt runs a DFS
from every employee to find the longest inward chain, which is `O(n^2)` on a long chain because
each start re-walks the same suffix. One Kahn peel computes every depth once, in the order that
makes each one final when it is read.

**Approach step by step**
1. Compute `indegree[node]`, counting how many employees name `node`.
2. Kahn-peel: repeatedly remove nodes with `indegree == 0`. While peeling `person`, update
   `depth[favorite[person]] = max(depth[favorite[person]], depth[person] + 1)`.
3. Whatever survives the peel is exactly the set of cycle nodes.
4. Walk each surviving cycle once to get its length, marking nodes so no cycle is walked twice.
5. Length 2 → add `depth[a] + depth[b]` to a running sum. Length ≥ 3 → keep the maximum.
6. Return `max(longest big cycle, sum over pairs)`.

**Complexity**
- Time: `O(n)` because each node is peeled at most once and each surviving node is walked at
  most once.
- Space: `O(n)` for `indegree`, `depth`, `removed`, and the queue.

**Edge cases to say out loud**
- Every employee in one big cycle, e.g. `[1,2,0]` → no pairs, answer is the cycle length 3.
- Two separate mutual pairs with no chains → answer 4, because both pairs share the table.
- A mutual pair with nothing attached → `depth` is 1 for each, so it contributes 2. Correct.
- A big cycle of length 5 against pairs summing to 4 → the big cycle wins; the `max` handles it.
- `n = 2` forces `favorite = [1,0]`, so the answer is 2.
- `depth` must start at 1, not 0, because a cycle node counts itself in its own block.

**Java solution**
```java
class Solution {
    public int maximumInvitations(int[] favorite) {
        final int n = favorite.length;

        int[] indegree = new int[n];
        for (int person = 0; person < n; ++person) ++indegree[favorite[person]];

        // depth[node] = longest chain of non-cycle people ending at node, node included.
        int[] depth = new int[n];
        Arrays.fill(depth, 1);
        boolean[] removed = new boolean[n];

        ArrayDeque<Integer> ready = new ArrayDeque<>();
        for (int person = 0; person < n; ++person)
            if (indegree[person] == 0) ready.add(person);

        // Peel the trees. Anyone who reaches indegree 0 cannot be on a cycle.
        while (!ready.isEmpty()) {
            int person = ready.poll();
            removed[person] = true;

            int boss = favorite[person];
            depth[boss] = Math.max(depth[boss], depth[person] + 1);
            if (--indegree[boss] == 0) ready.add(boss);
        }

        int longestBigCycle = 0;   // best single cycle of length >= 3, it needs the whole table
        int pairsTotal = 0;        // every mutual pair plus its two chains, they share a table

        for (int person = 0; person < n; ++person) {
            if (removed[person]) continue;      // a tree node, already accounted for

            // Walk this cycle exactly once, marking nodes so it is never walked again.
            int length = 0;
            int walker = person;
            while (!removed[walker]) {
                removed[walker] = true;
                ++length;
                walker = favorite[walker];
            }

            if (length == 2) {
                // depth counts each pair member itself, so this is 2 + chainA + chainB.
                pairsTotal += depth[person] + depth[favorite[person]];
            } else {
                longestBigCycle = Math.max(longestBigCycle, length);
            }
        }

        return Math.max(longestBigCycle, pairsTotal);
    }
}
```

**State-wise dry run**
Input: `favorite = [1,0,0,1,5,6,4]`

Edges: `0->1`, `1->0`, `2->0`, `3->1`, `4->5`, `5->6`, `6->4`.
So there is a mutual pair `0 <-> 1` with chains `2->0` and `3->1`, plus a separate 3-cycle
`4 -> 5 -> 6 -> 4`.

Initial indegrees: `0:2` (from 1 and 2), `1:2` (from 0 and 3), `2:0`, `3:0`, `4:1`, `5:1`, `6:1`.
Initial `depth` is 1 everywhere.

Peel phase, queue seeded with `[2, 3]`:

| Step | popped | boss | depth update | indegree[boss] | queue after |
|---|---|---|---|---|---|
| 1 | 2 | 0 | depth[0] = max(1, 1+1) = 2 | 2 → 1 | [3] |
| 2 | 3 | 1 | depth[1] = max(1, 1+1) = 2 | 2 → 1 | [] |

Queue empty. `removed = {2, 3}`. Survivors are `0, 1, 4, 5, 6`, exactly the cycle nodes.

Cycle phase, scanning `person` from 0 upward:

| Step | person | walk | length | branch taken | pairsTotal | longestBigCycle |
|---|---|---|---|---|---|---|
| 3 | 0 | 0 → 1 → (0 already marked) | 2 | pair: depth[0] + depth[1] = 2 + 2 | 4 | 0 |
| 4 | 1 | skipped, marked in step 3 | — | — | 4 | 0 |
| 5 | 2 | skipped, peeled | — | — | 4 | 0 |
| 6 | 3 | skipped, peeled | — | — | 4 | 0 |
| 7 | 4 | 4 → 5 → 6 → (4 already marked) | 3 | big cycle: max(0, 3) | 4 | 3 |
| 8 | 5 | skipped, marked in step 7 | — | — | 4 | 3 |
| 9 | 6 | skipped, marked in step 7 | — | — | 4 | 3 |

Answer: **4** = `max(longestBigCycle = 3, pairsTotal = 4)`. The pair block `2, 0, 1, 3` seats
four people, which beats seating the 3-cycle `4, 5, 6` alone. Note that the two options cannot
be combined, because the 3-cycle would need the table to itself.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2360 — Longest Cycle in a Graph**: the same functional-graph structure, but only the
  longest cycle is asked for, so timestamps replace the peel.
- **LC 2359 — Closest Node to Two Nodes**: same graph, and the forced walk is what bounds the
  work at `O(n)`.
- **LC 685 — Redundant Connection II**: also "n nodes, n edges", so exactly one cycle region,
  but directed and with the two-parent case on top.

---

## 6. Assigned problems: cue → variant → trap → follow-up

| LC | Cue in the statement | Which variant it is | The trap | Likely follow-up |
|---|---|---|---|---|
| 141 | linked list, "is there a loop" | Floyd phase 1 | forgetting `fast.next` null check, so a two-node list crashes | "find the entry" → 142 |
| 142 | "return the node where the cycle begins" | Floyd phase 2 | resetting **both** pointers to head instead of one | "prove why phase 2 lands on the entry" |
| 202 | "repeats endlessly in a cycle which does not include 1" | Floyd on `x -> sumOfSquaredDigits(x)` | assuming an upper bound is needed; the sequence is automatically bounded | "which numbers are the fixed points?" (1, and the cycle at 4) |
| 287 | length `n+1`, values in `[1,n]`, read-only, `O(1)` space | array as functional graph, Floyd | reading the answer as an index instead of a value | "what if values were `[0,n-1]`?" (breaks: index 0 can be on the cycle) |
| 261 | `n` nodes, edge list, "is it a valid tree" | count edges + connectivity | checking only acyclic, which accepts a forest | "what if the graph is directed?" → rooted-tree check as in 1361 |
| 684 | undirected, `n` edges, "return the edge to remove" | DSU first failing unite | using DFS and then struggling to pick the last edge in input order | "now the edges are directed" → 685 |
| 685 | directed, `n` edges, "remove one edge to get a rooted tree" | two-parent vs cycle case split | returning the earlier edge whenever a two-parent node exists | "what if two edges were added?" (no longer unique, needs search) |
| 1361 | `leftChild` / `rightChild` arrays, "is it one binary tree" | indegree ≤ 1, one root, reachable | stopping at "exactly one indegree-0 node", which accepts tree + separate cycle | "return the root", or "validate a k-ary tree" |
| 802 | "every possible path leads to a terminal node" | cycle reachability, reverse topo peel | finding only cycle members, missing nodes that merely feed a cycle | "count nodes that can reach a cycle" (the complement) |
| 1059 | "all paths from source lead to destination" | three-colour DFS with memo | forgetting that `destination` must itself be a sink | "what if several destinations are allowed?" (set membership at dead ends) |
| 2360 | `edges[i]` is one successor or `-1`, "longest cycle" | timestamp walk | mistaking a node stamped by an earlier walk for a fresh cycle | "longest cycle in a general digraph" → NP-hard |
| 2127 | one favourite each, one round table | functional graph: max big cycle vs sum of extended pairs | taking only the best pair, or trying to attach a chain to a 3-cycle | "two tables instead of one" (take the two best structures) |
| 1559 | grid, "cycle of the same value, length ≥ 4" | grid DFS with parent **cell** | checking the length-4 condition explicitly instead of noting the grid is bipartite | "8-directional movement" (breaks bipartiteness, 3-cycles appear) |
| 2359 | `edges[i]` single successor, two starting nodes | two forced walks, minimise `max` of distances | using sum instead of max, or forgetting the smallest-index tie-break | "three starting nodes", or "weighted edges" → Dijkstra |

---

## 7. Tradeoffs

### 7.1 DFS vs Kahn vs DSU for cycle detection

| | DFS (`visited` + `pathVisited`) | Kahn (indegree peel) | DSU (union failure) |
|---|---|---|---|
| Works on undirected | yes, with the parent skip | no (indegree is meaningless) | yes |
| Works on directed | yes | yes | no, direction is invisible |
| Time | `O(V + E)` | `O(V + E)` | `O(E α(V))` |
| Space | `O(V)` plus recursion depth up to `V` | `O(V)`, iterative | `O(V)` |
| Gives the cycle itself | yes, read it off the recursion stack | no, only that one exists | only the closing edge |
| Gives a topological order too | yes, reverse postorder | yes, the pop order | no |
| Handles a stream of edges online | no, needs a rebuild | no, needs a rebuild | yes, `O(α)` per edge |
| Recursion stack risk at `V = 10^5` | real, a path graph blows it | none | none |

**Pick DFS when** you need the actual cycle, or a per-node verdict you can memoise (802, 1059),
or you are already recursing for another reason.

**Pick Kahn when** the graph is directed, `V` is large enough that recursion depth worries you,
you want the topological order as a byproduct, or you want the *cycle region* as the leftover
after peeling (2127).

**Pick DSU when** the graph is undirected and the input is an edge list, especially when the
question asks *which* edge closed the cycle (684), or edges arrive one at a time, or you want
the answer in input order for free.

**One thing DSU cannot do:** detect directed cycles. `1 -> 2` and `1 -> 3` and `2 -> 3` unite
into one set with no failure on the undirected view, yet as a directed graph node 3 has two
parents. That is exactly why 685 needs a separate two-parent pass.

**One thing Kahn cannot do:** work on undirected graphs. The undirected analogue is peeling
degree-**1** nodes, which finds the cycle region of an undirected graph but is a different
algorithm with a different threshold.

### 7.2 Floyd vs a hash set

Both detect a cycle in an implicit sequence.

| | Floyd tortoise-hare | hash set of seen states |
|---|---|---|
| Time | `O(a + L)`, so `O(n)` | `O(n)` expected, with hashing constants |
| Space | `O(1)` | `O(n)` |
| Finds the entry | yes, phase 2 | yes, the first state already in the set |
| Finds the cycle length | yes, keep one pointer fixed and lap it | yes, from stored step numbers |
| Needs states to be hashable | no | yes |
| Needs states to be revisitable cheaply | yes, phase 2 re-walks the tail | no |
| Easy to explain under pressure | phase 2 needs the proof | trivial |
| Works when the state is huge | yes, only two states are held | memory grows with each state stored |

**Pick the hash set when** space is not constrained and clarity matters, or the state is not a
pointer you can re-walk (say a board position generated by an expensive function).

**Pick Floyd when** the problem explicitly says `O(1)` space (287), or the input is read-only,
or the state space is huge but each step is cheap.

**Brent's algorithm** is worth naming as the third option: same `O(1)` space, but it uses
powers-of-two jumps and typically performs fewer `next` evaluations than Floyd. It also yields
the cycle length directly. Mention it if the interviewer pushes on constant factors.

### 7.3 When the graph type decides for you

- Out-degree ≤ 1 → do not reach for DFS. A walk with timestamps is shorter, iterative, and
  gives cycle lengths and entry points for free (2360, 2359).
- `n` nodes and `n` edges → exactly one cycle region per component. Every question reduces to
  "find that region" (684, 685, 2127).
- `n` nodes and `n-1` edges → acyclic is equivalent to connected, so you only check one (261).
- A grid → bipartite, so no odd cycles. Any length constraint below 4 is automatic (1559).
- Weighted with negatives → the question is almost certainly about a **negative** cycle, and
  the tool is Bellman-Ford's `V`-th round, not DFS.

---

## 8. One-page recall

```
undirected exists?      DFS(node, parent), skip parent only          O(V+E)
undirected which edge?  DSU, first failing unite                     O(E α)
directed exists?        DFS + pathVisited, reset on backtrack        O(V+E)
directed, no recursion  Kahn, processed < V                          O(V+E)
directed which edge?    two-parent pass, then DSU skipping the later O(V α)
reaches a cycle?        reverse graph + out-degree peel (802)        O(V+E)
on a cycle? (functional) Kahn peel, survivors are the cycles (2127)  O(V)
longest (functional)    timestamps, clock - visitTime[meet] (2360)   O(V)
longest (general)       NP-hard, say it                              —
shortest (girth)        BFS from every node, non-tree edges          O(V(V+E))
through a given edge    delete it, shortest path back, +1            O(E log V)
entry point             Floyd phase 2, a + b ≡ 0 (mod L)             O(n), O(1) space
count independent       E - V + components                          O(E α)
negative cycle          Bellman-Ford, V-th round still relaxes       O(VE)
node k on a cycle?      SCC of k has size > 1, or self-loop          O(V+E)
grid same value         DFS with parent CELL, ≥4 is automatic        O(mn)
```
