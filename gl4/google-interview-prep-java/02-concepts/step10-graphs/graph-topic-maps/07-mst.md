# GRAPHS 07 — Minimum Spanning Trees (Google L4 Final Revision)

Assigned: **1584, 1489, 3600, 3613**. Neighbours: DSU is file 06, bottleneck paths file 04,
Dijkstra file 05.

An MST question is never "write Prim". It is one of four things: build the tree, judge a single
edge, split into clusters, or squeeze a threshold. All four run on the same idea in §2. Learn that
idea and the rest is bookkeeping.

---

## 1. Mini decision map

Read the statement. Find the first matching line.

```
The question mentions "connect everything as cheaply as possible"
│
├─ just the total cost ................................ BUILD AN MST
│   ├─ graph is DENSE (complete, or E ≈ V²) ........... Prim, O(V²) array version   (LC 1584)
│   │      V ≤ 1000 complete graph = 500k edges. Do NOT sort them.
│   ├─ graph is SPARSE (E given as a list) ............ Kruskal = sort + DSU, O(E log E)
│   └─ edges ARRIVE one at a time / already sorted .... Kruskal (Prim needs the whole adjacency)
│
├─ a question about ONE edge ........................... JUDGE THE EDGE            (LC 1489)
│   ├─ "is this edge in EVERY MST?" ................... critical: ban it, rebuild, cost went UP
│   │                                                    (or the graph fell apart)
│   └─ "is this edge in SOME MST?" .................... pseudo-critical: force it in first,
│                                                        rebuild, cost stayed the SAME
│
├─ "at most k groups / clusters, minimise the worst group"  STOP KRUSKAL EARLY     (LC 3613)
│       sort ascending, union until components ≤ k, answer = last edge that merged
│
├─ "maximise the weakest link" / "minimise the strongest link" in a TREE
│   ├─ plain, no budget .............................. MST's heaviest edge IS the answer (§4.6)
│   └─ with a budget, upgrades, or forced edges ....... binary search the threshold +
│                                                        DSU feasibility check       (LC 3600)
│
└─ "maximise the weakest link on a PATH between s and t"  NOT an MST question by name,
        but the same tool works: sort edges descending, DSU until s and t connect.
        The MST also answers it — see §4.6 and §7.3.
```

Two phrases that look like MST and are not: "shortest path from node 0 to everyone" is a
shortest-path tree, a **different** tree (§7.3 has the three-node counterexample), and "minimum cost
to visit every node and come back" is TSP — say so out loud.

---

## 2. The two algorithms and the one property behind both

### 2.1 The cut property (say this sentence in the interview)

> Split the nodes into two non-empty groups any way you like. Look at all the edges with one
> endpoint in each group. **The lightest of those edges is in some MST.**

That is the whole theory. Both algorithms are just different ways of picking a cut.

Why it is true (the exchange argument). Let `e` be a lightest edge crossing the split, and take any
spanning tree `T` that does not use `e`. `T` connects the two groups, so it uses some other crossing
edge `f`, and `w(f) >= w(e)` because `e` was the lightest crossing. Add `e` to `T`: that creates
exactly one cycle, and a cycle that leaves a group must come back, so `f` sits on that cycle. Remove
`f`. What is left is still a spanning tree and its weight did not go up. So there is always an MST
containing `e`.

*Corner case worth stating:* if the lightest crossing edge is **strictly** lighter than every
other crossing edge, it is in **every** MST. Ties are exactly where multiple MSTs come from,
and exactly what LC 1489 is testing.

### 2.2 The cycle property (the mirror image)

> On any cycle, the heaviest edge can be left out of some MST.

This is the licence Kruskal uses to throw an edge away. When Kruskal reaches an edge whose endpoints
are already in the same DSU set, a path between them already exists made of edges it accepted
earlier, and every one of those was processed earlier so every one weighs `<=` the current edge. The
current edge is therefore a heaviest edge on the cycle it would close, and skipping it costs nothing.

### 2.3 Prim — grow one tree, always leave by the cheapest door

The cut Prim uses is (visited, not-visited). The cheapest edge leaving the visited set is a
lightest crossing edge, so the cut property makes it safe.

```java
// Weight of the MST of a connected graph. adjacency.get(node) = list of {neighbour, weight}.
static int primWeight(int n, List<List<int[]>> adjacency) {
    // Each heap entry is {weight, node, parent}. The comparator orders by weight first
    // (then node, then parent), which makes it a MIN heap on weight.
    PriorityQueue<int[]> minHeap = new PriorityQueue<>(
        Comparator.<int[]>comparingInt(a -> a[0]).thenComparingInt(a -> a[1]).thenComparingInt(a -> a[2]));
    boolean[] visited = new boolean[n];

    minHeap.add(new int[]{0, 0, -1});   // start anywhere; parent -1 means "no edge paid for this one"
    int mstWeight = 0;

    while (!minHeap.isEmpty()) {
        int[] top = minHeap.poll();
        int weight = top[0];
        int node = top[1];

        if (visited[node]) continue;    // stale entry: a cheaper edge already claimed this node
        visited[node] = true;           // mark visited only when adding to MST
        mstWeight += weight;

        for (int[] edge : adjacency.get(node)) {
            int neighbour = edge[0], edgeWeight = edge[1];
            if (!visited[neighbour]) minHeap.add(new int[]{edgeWeight, neighbour, node});
        }
    }
    return mstWeight;
}
```

**Why `visited` is set on POP and never on PUSH.** A node gets pushed once per edge that reaches it,
so the heap holds several entries for the same node at different weights. Set `visited[neighbour] = 1`
at push time and the node is locked to the *first* edge that happened to reach it, not the cheapest,
and the tree you build is not minimum. Setting it on pop means the first entry to surface is the
cheapest, and every later copy is skipped by `if (visited[node]) continue;`. That is lazy deletion,
and it is why the heap holds O(E) entries instead of O(V).

Need the edges themselves, not just the weight? That is what the third slot is for. Same walk, two
changed lines:

```java
// Returns n-1 rows of {parent, node, weight}. Only the marked lines differ from primWeight.
static List<int[]> primEdges(int n, List<List<int[]>> adjacency) {
    PriorityQueue<int[]> minHeap = new PriorityQueue<>(
        Comparator.<int[]>comparingInt(a -> a[0]).thenComparingInt(a -> a[1]).thenComparingInt(a -> a[2]));
    boolean[] visited = new boolean[n];
    List<int[]> treeEdges = new ArrayList<>();                      // <- collect instead of sum

    minHeap.add(new int[]{0, 0, -1});
    while (!minHeap.isEmpty()) {
        int[] top = minHeap.poll();
        int weight = top[0], node = top[1], parent = top[2];         // <- parent is used now

        if (visited[node]) continue;
        visited[node] = true;                                        // mark visited only when adding to MST
        if (parent != -1) treeEdges.add(new int[]{parent, node, weight});  // <- start node pays nothing

        for (int[] edge : adjacency.get(node)) {
            int neighbour = edge[0], edgeWeight = edge[1];
            if (!visited[neighbour]) minHeap.add(new int[]{edgeWeight, neighbour, node});
        }
    }
    return treeEdges;
}
```

Complexity: O(E log E) time, O(V + E) space. On a dense graph swap the heap for a scan — §5 Q1.

### 2.4 Kruskal — sort every edge, keep the ones that merge something

The cut Kruskal uses is implicit: when it accepts the lightest edge joining two different
components, that edge is the lightest edge crossing the cut (that component, everything else).

```java
class DisjointSet {
    int[] parent;
    int[] setSize;
    int components;                 // starts at n, drops by one per successful union

    DisjointSet(int n) {
        parent = new int[n];
        setSize = new int[n];
        Arrays.fill(setSize, 1);
        components = n;
        for (int node = 0; node < n; ++node) parent[node] = node;
    }

    int findRoot(int node) {
        if (parent[node] == node) return node;
        return parent[node] = findRoot(parent[node]);      // path compression
    }

    // Returns false when a and b were already together, which means this edge closes a cycle.
    boolean unite(int a, int b) {
        int rootA = findRoot(a), rootB = findRoot(b);
        if (rootA == rootB) return false;
        if (setSize[rootA] < setSize[rootB]) { int t = rootA; rootA = rootB; rootB = t; }   // hang the smaller tree
        parent[rootB] = rootA;
        setSize[rootA] += setSize[rootB];
        --components;
        return true;
    }
}

// edges[i] = {u, v, weight}. Returns the MST weight, or -1 if the graph is disconnected.
static int kruskalWeight(int n, int[][] edges) {
    edges = edges.clone();          // C++ took a copy; sort a copy of the row references here too
    Arrays.sort(edges, (a, b) -> Integer.compare(a[2], b[2]));

    DisjointSet dsu = new DisjointSet(n);
    int mstWeight = 0;
    for (int[] edge : edges)
        if (dsu.unite(edge[0], edge[1])) mstWeight += edge[2];   // accepted only when it merges

    return dsu.components == 1 ? mstWeight : -1;   // still split up = no spanning tree exists
}
```

Complexity: O(E log E) for the sort, then O(E α(V)) for the DSU, so the sort dominates. Space O(V).

Three things this shape gives you for free:

- **Disconnection detection.** `components != 1` at the end means no spanning tree. Every variant
  below leans on this instead of a separate connectivity pass.
- **Early exit.** `if (dsu.components == 1) break;` stops the loop once the tree is done.
- **Stopping short.** Change the exit test to `components <= k` and you have LC 3613.

### 2.5 The invariants to recite

| Claim | Why |
|---|---|
| Prim's popped node is final | it arrived through a lightest edge across the (visited, unvisited) cut |
| Kruskal's accepted edge is final | it is the lightest edge across the cut (its component, the rest) |
| Kruskal's skipped edge is safe to skip | it is a heaviest edge on the cycle it would close |
| the MST has exactly V-1 edges | any fewer leaves it split, any more makes a cycle |
| all MSTs have the same multiset of weights | so "the MST weight" is well defined even when the tree is not |
| negative weights are fine | neither algorithm compares a weight against 0, only against other weights — unlike Dijkstra, MST does not care about negative edges |

---

## 3. The assigned problems as variants of §2

| LC | What it really asks | The change to §2 |
|---|---|---|
| 1584 | build an MST of a complete geometric graph | never materialise the edges — Prim O(V²) |
| 1489 | judge every edge one at a time | 2·E extra Kruskal runs, ban-one and force-one |
| 3600 | maximise the weakest edge under a budget | binary search the threshold, DSU checks feasibility |
| 3613 | at most k components, minimise the worst | Kruskal, stop when components ≤ k |

**1584 and 1489 are worked end to end in §5** — statement, brute force, code, edge cases, dry run.
1584's dense O(V²) code is in §5 Q1; the heap version and why it loses is below. 3600 and 3613 get
their full code here.

### 3.1 LC 1584 — the version you would write on a sparse graph, and why it loses here

The graph is complete: `n <= 1000` points means `n·(n-1)/2 ≈ 500,000` edges. Prim with a heap still
works, but every popped node pushes n-1 fresh entries, so the heap grows to O(V²) and pays a log per
operation.

```java
class Solution {
    // Heap Prim on the implicit complete graph. Correct, but slower than the array scan in §5 Q1.
    public int minCostConnectPoints(int[][] points) {
        final int n = points.length;
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(
            Comparator.<int[]>comparingInt(a -> a[0]).thenComparingInt(a -> a[1]).thenComparingInt(a -> a[2]));
        boolean[] visited = new boolean[n];

        minHeap.add(new int[]{0, 0, -1});           // {weight, point, parent}
        int totalCost = 0, pointsAdded = 0;

        while (pointsAdded < n) {
            int[] top = minHeap.poll();
            int weight = top[0], node = top[1];

            if (visited[node]) continue;
            visited[node] = true;                   // mark visited only when adding to MST
            totalCost += weight;
            ++pointsAdded;

            for (int other = 0; other < n; ++other) {   // no adjacency list: generate on the spot
                if (visited[other]) continue;
                int distance = Math.abs(points[node][0] - points[other][0]) +
                               Math.abs(points[node][1] - points[other][1]);
                minHeap.add(new int[]{distance, other, node});
            }
        }
        return totalCost;
    }
}
```

Measured on 1000 random points (on the C++ original, clang++ -O2, same machine, same input; Java timings will differ): array Prim **3 ms**,
Kruskal over all 499,500 sorted edges **67 ms**. The heap version sits between them. All three
return the same answer; only one of them is the answer to "which would you write and why".

### 3.2 LC 3600 — Maximize Spanning Tree Stability with Upgrades

`edges[i] = {u, v, strength, must}`. Every `must == 1` edge is forced into the tree and cannot be
upgraded. Up to `k` of the optional edges may have their strength doubled, each at most once.
Stability = the **minimum** strength in the tree. Maximise it, or return -1.

Three separate ideas stack here, and naming them in order is most of the solve.

1. **"Maximise the minimum" means binary search the answer.** Feasibility is monotone: if every node
   can be connected using only edges of effective strength `>= target`, the same tree works for any
   smaller target. So `canReach(target)` is false-false-…-true-true and we want the last true.
2. **The forced edges cap the answer.** A `must` edge cannot be upgraded and cannot be dropped, so
   the final minimum can never exceed the weakest forced edge — that is the search's upper bound.
   With no forced edges at all, the cap is `max(2 * strength)` over every edge.
3. **Feasibility is a three-pass DSU.** Forced edges, then free edges, then paid upgrades — and only
   pay when the edge actually merges two components.

```java
class Solution {
    public int maxStability(int n, int[][] edges, int k) {
        // Pass A: the forced edges alone must form a forest. If two of them close a
        // cycle there is no spanning tree that contains all of them.
        DisjointSet mandatoryOnly = new DisjointSet(n);
        int weakestMandatory = Integer.MAX_VALUE;
        for (int[] edge : edges) {
            if (edge[3] == 1) {
                weakestMandatory = Math.min(weakestMandatory, edge[2]);
                if (!mandatoryOnly.unite(edge[0], edge[1])) return -1;
            }
        }

        // Pass B: with every edge available, is the graph connected at all?
        DisjointSet everything = new DisjointSet(n);
        for (int[] edge : edges) everything.unite(edge[0], edge[1]);
        if (everything.components > 1) return -1;

        // The forced edges cannot be upgraded, so the weakest of them caps the answer.
        int upperBound = weakestMandatory;
        if (weakestMandatory == Integer.MAX_VALUE) {   // no forced edge: cap is the best upgrade
            upperBound = 0;
            for (int[] edge : edges) upperBound = Math.max(upperBound, 2 * edge[2]);
        }

        // Largest feasible target. Upper-biased midpoint because the keep-branch is low = middle.
        int low = 1, high = upperBound;
        while (low < high) {
            int middle = low + (high - low + 1) / 2;
            if (canReach(n, edges, k, middle)) low = middle;
            else high = middle - 1;
        }
        return low;
    }

    // Can every node be connected using only edges of effective strength >= target, with all
    // forced edges included and at most upgradeBudget doublings spent?
    private boolean canReach(int n, int[][] edges, int upgradeBudget, int target) {
        DisjointSet dsu = new DisjointSet(n);

        // 1. Forced edges go in no matter what. target <= weakestMandatory guarantees they
        //    satisfy the threshold, so this never secretly lowers the answer.
        for (int[] edge : edges)
            if (edge[3] == 1) dsu.unite(edge[0], edge[1]);

        // 2. Optional edges that already clear the bar are free. Spend nothing on them.
        for (int[] edge : edges)
            if (edge[3] == 0 && edge[2] >= target) dsu.unite(edge[0], edge[1]);

        // 3. Now the edges that need the doubling. Pay one upgrade per MERGE, never for a cycle.
        int upgradesUsed = 0;
        for (int[] edge : edges) {
            if (edge[3] == 1) continue;
            if (edge[2] >= target) continue;          // already handled free in step 2
            if (2 * edge[2] < target) continue;       // useless even doubled
            if (dsu.unite(edge[0], edge[1])) ++upgradesUsed;
        }

        return dsu.components == 1 && upgradesUsed <= upgradeBudget;
    }
}
```

Why the greedy inside `canReach` is not a guess: after step 2 the components are fixed, and joining
`c` components needs exactly `c - 1` edges whichever ones you pick. So unioning every usable upgrade
edge and counting the merges gives the *minimum* number of upgrades any solution could need. If that
count exceeds `k`, no ordering saves you.

Three traps, all of which produce a wrong answer that still passes the samples:

- **Skipping step 1.** If `canReach` filters forced edges by strength like everything else, a weak
  forced edge silently drops out of the tree and the function reports a target the real tree cannot
  reach. It survives here *only* because the bound is clamped to `weakestMandatory` — change the
  bound and the bug appears. Union them unconditionally.
- **Paying for an edge that was already free.** Dropping the `edge[2] >= target` skip in step 3
  burns budget on an edge that needed no upgrade, and `canReach` rejects a feasible target.
- **`middle = (low + high) / 2` with `low = middle`.** When `high == low + 1` the midpoint is `low`,
  nothing moves, and it spins forever. Upper-biased midpoint or bust.

Complexity: O(E α(V)) per check, O(log(max strength)) checks, so O(E log S). Space O(V).

Worked samples: `n=3, edges={{0,1,2,1},{1,2,3,0}}, k=1 -> 2` (the forced edge caps it at 2, no
upgrade can help). `n=3, edges={{0,1,4,0},{1,2,3,0},{0,2,1,0}}, k=2 -> 6` (double 4→8 and 3→6, the
min is 6). `n=3`, all three edges forced in a triangle, `k=0 -> -1`.

### 3.3 LC 3613 — Minimize Maximum Component Cost

Remove any edges so at most `k` components remain. A component's cost is its heaviest remaining
edge (0 if it has none). Minimise the largest component cost.

*Key insight:* stop thinking about removal. Start from `n` isolated nodes and **add** the cheapest
edges until only `k` components are left. Every merge is forced — you cannot get from `n` components
down to `k` with fewer than `n - k` merges — and the cheapest legal merges are exactly what Kruskal
picks. The last edge you were forced to accept is the answer, because every earlier accepted edge is
lighter and every later edge can be deleted.

The second reason removal is the wrong frame: inside a component you may throw away edges too, so a
component's cost is never worse than the heaviest edge of *its own* spanning tree. That is why a
spanning forest is the only structure worth reasoning about.

```java
class Solution {
    public int minCost(int n, int[][] edges, int k) {
        Arrays.sort(edges, (a, b) -> Integer.compare(a[2], b[2]));

        DisjointSet dsu = new DisjointSet(n);
        int answer = 0;                       // k >= n: keep everything isolated, every cost is 0

        for (int[] edge : edges) {
            if (dsu.components <= k) break;   // few enough groups already, the rest can be deleted
            // Cheapest first, so the last edge that merges anything is the heaviest we must accept.
            if (dsu.unite(edge[0], edge[1])) answer = edge[2];
        }
        return answer;
    }
}
```

Read it as Kruskal with the finish line moved: normally you stop at `components == 1`, here you
stop at `components <= k`. Same code, same proof.

*The kth-largest view (say this as the follow-up answer).* Run Kruskal to completion, list the
`n - 1` MST edges in ascending order, and delete the `k - 1` heaviest. You get `k` components and
the largest surviving edge is MST edge number `n - k`. That is the same number the loop above
returns, and it makes the "which edges do I cut?" question trivial to answer: the top `k - 1` MST
edges.

Complexity: O(E log E). Space O(V). `n <= 5·10^4`, `E <= 10^5`, comfortable. Edge cases: `k == n`
returns 0 with no loop iterations; `k == 1` is a plain MST and the answer is its heaviest edge; the
problem promises a connected graph, so the loop always reaches `k`.

---

## 4. Follow-up ladder

Interviewers walk up this ladder. Each rung is one sentence of new work on top of the last.

### 4.1 The MST weight, then the MST edges
Prim or Kruskal, §2, O(E log E). For the edges themselves: Prim keeps the `parent` slot and emits
`{parent, node, weight}` on each pop (§2.3); Kruskal pushes the edge whenever `unite` returns true.
No extra cost either way.

### 4.3 Second-best MST
The second-best spanning tree differs from the MST in **exactly one edge**. For each non-tree edge
`(u, v, w)`, adding it to the MST creates one cycle, and the best you can do is drop the heaviest
MST edge on the tree path `u → v`. Take the smallest resulting total.

```
secondBest = min over non-tree edges (u,v,w) of  mstWeight + w - heaviestOnTreePath(u, v)
```

Getting `heaviestOnTreePath`: DFS from every node over the MST carrying the max weight so far —
O(V²), fine up to a few thousand nodes. For big V, binary lifting stores `maxEdge[node][2^j]`
alongside the ancestor table and answers each query in O(log V).

Verified on the triangle `0-1=1, 1-2=2, 0-2=3`: MST is `{1, 2}` weighing 3, the only non-tree edge
is `(0,2,3)`, its tree path's heaviest edge is 2, so second best is `3 + 3 - 2 = 4`.

*Caveat to say:* if the MST is not unique, "second best" usually means second-best **distinct
tree**, which can have the *same* weight as the MST. Ask which they mean.

### 4.4 Is the MST unique?
Two equivalent tests, both worth knowing:

- **Swap test.** Unique iff no non-tree edge `(u,v,w)` has `w` exactly equal to the heaviest MST edge
  on the path `u → v`. Equality means a free swap exists, so another MST exists. That is §4.3 with
  `secondBest == mstWeight`.
- **1489 test.** Unique iff **every** edge that appears in some MST is critical — that is, iff 1489's
  pseudo-critical list comes back empty. Same idea, phrased with the tools you already built.

Ties are necessary but not sufficient: the square with all weights 1 has four MSTs, but
`0-1=1, 1-2=1, 0-2=5` has equal weights and still one MST, because the tie edges are not
interchangeable across any cycle.

### 4.5 Maximum spanning tree
Negate every weight and run the same code, or sort descending in Kruskal / use a max-heap in Prim.
The cut property flips into "the heaviest edge crossing any cut is in some maximum spanning tree".
Nothing else changes. Used for "keep the strongest links".

### 4.6 Bottleneck spanning tree = the MST's heaviest edge
Claim: **an MST minimises the heaviest edge over all spanning trees.**

Proof, and it is short enough to say. Let `T` be an MST whose heaviest edge `e` weighs `W`. Suppose
some spanning tree `T'` has every edge lighter than `W`. Delete `e` from `T`, splitting the nodes into
`S` and the rest. `T'` is spanning, so it contains some edge `f` crossing that split, and `w(f) < W`.
Then `T - e + f` is a spanning tree lighter than `T` — contradiction. So no spanning tree beats `W`.

The converse fails: a minimum bottleneck spanning tree need not be an MST, because it only cares
about its worst edge and can be sloppy about the rest.

This is the bridge to file 04's minimax family. "Maximise the minimum edge on a path from s to t" is
answered by sorting descending and unioning until `s` and `t` connect — the same DSU sweep, stopped
at a different condition. Path bottlenecks and tree bottlenecks share one machine.

### 4.7 k clusters with maximum spacing
That is LC 3613 (§3.3): stop Kruskal at `components <= k`. The classic phrasing is "single-link
clustering" — spacing between clusters is maximised by deleting the `k - 1` heaviest MST edges.

### 4.8 Directed graphs
There is no MST. The directed analogue is a **minimum spanning arborescence** (all nodes reachable
from a fixed root), solved by Chu–Liu/Edmonds in O(V·E). Name it, say it is out of scope for a
45-minute interview, and move on. Prim and Kruskal are both wrong on directed input — the cut property
assumes an edge can be crossed in either direction.

---

## 5. Worked examples

## Q1. Laying fibre between data halls · LC 1584 — Min Cost to Connect All Points

**The problem (as an interviewer would say it)**
You are given the floor coordinates of some data halls in a campus. You can lay a fibre run between
any two halls, and because the ducting follows the aisles, the cost of a run is the Manhattan
distance between them — horizontal gap plus vertical gap. Every hall has to end up able to reach
every other hall, directly or by hopping through others. Find the cheapest total amount of fibre.

**Input / Output**
- Input: `points`, where `points[i] = {x, y}`
- Output: the minimum total cost to connect all points
- Constraints: `1 <= n <= 1000`, `-10^6 <= x, y <= 10^6`, all points distinct

**Example**
```
Input:  points = [[0,0],[2,2],[3,10],[5,2],[7,0]]
Output: 20
Why:    runs 0-1 (4), 1-3 (3), 3-4 (4), 1-2 (9) reach every hall and cost 20 together.
```

**How to recognise it (under 2 minutes)**
- "connect all" plus "cheapest total" -> minimum spanning tree, not shortest path.
- Any pair of points may be joined -> the graph is complete. You are given nodes, not edges.
- `n <= 1000` -> `n(n-1)/2 ≈ 500,000` implicit edges. Small enough to touch, too many to sort
  comfortably. That points at Prim, not Kruskal.
- The cost formula is given, not the edges -> compute distance on demand.

**The idea in plain words**
Start with one hall already connected. Keep a single number for every other hall: the cheapest known
run from the connected group to that hall. Pick the hall with the smallest such number, pay for it,
and add it to the group. Adding a hall can only make other halls cheaper to reach, so update each
remaining hall's number against the distance to the hall you just added. Repeat until everything is in.

*Key insight:* on a complete graph, finding the cheapest hall to add next by scanning the array is
O(V) and there are V rounds, giving O(V²) — the same as the number of edges. A heap cannot beat that,
because it still has to look at all V² distances and now pays a log per look. On a dense graph, drop
the heap.

**Approach step by step**
1. `cheapestReach[point]` = cheapest known distance from the tree to that point. Set all to
   infinity, then `cheapestReach[0] = 0`.
2. Repeat n times: scan for the not-yet-added point with the smallest `cheapestReach`.
3. Add it, pay `cheapestReach[chosen]`.
4. For every point still outside, lower its `cheapestReach` to the distance from `chosen` if that
   is smaller.
5. After n rounds the total is the MST weight.

**Complexity**
- Time: O(V²) because each of V rounds does one O(V) scan and one O(V) relax pass.
- Space: O(V) because only two arrays of length n exist. No edge list is ever built.

**Edge cases to say out loud**
- `n == 1` -> answer 0; the first round pays `cheapestReach[0] = 0` and stops.
- `n == 2` -> answer is the single distance between them.
- Coordinates can be negative -> `abs` on the difference, and never sum coordinates before
  subtracting.
- Max distance is `4·10^6` and there are at most 999 runs, so the total fits in `int` — if unsure,
  use `long` and say why.
- Duplicate points would give a 0-cost run, which is legal, though the constraints forbid them.

**Java solution**
```java
class Solution {
    public int minCostConnectPoints(int[][] points) {
        final int n = points.length;

        // cheapestReach[p] = cost of the cheapest run from the built tree to point p.
        int[] cheapestReach = new int[n];
        Arrays.fill(cheapestReach, Integer.MAX_VALUE);
        boolean[] inTree = new boolean[n];
        cheapestReach[0] = 0;                  // seed the tree with point 0, free
        int totalCost = 0;

        for (int step = 0; step < n; ++step) {
            // Cheapest door out of the tree. On a complete graph this scan replaces the heap.
            int chosen = -1;
            for (int candidate = 0; candidate < n; ++candidate)
                if (!inTree[candidate] &&
                    (chosen == -1 || cheapestReach[candidate] < cheapestReach[chosen]))
                    chosen = candidate;

            inTree[chosen] = true;             // mark visited only when adding to MST
            totalCost += cheapestReach[chosen];

            // The tree just grew. Every outside point may now be cheaper to reach.
            for (int other = 0; other < n; ++other) {
                if (inTree[other]) continue;
                int distance = Math.abs(points[chosen][0] - points[other][0]) +
                               Math.abs(points[chosen][1] - points[other][1]);
                if (distance < cheapestReach[other]) cheapestReach[other] = distance;
            }
        }
        return totalCost;
    }
}
```

**Brute force first, and the repeated work it exposes**
The naive answer is "try every set of n-1 runs and keep the cheapest connected one" — `C(500000, 999)`
subsets, unusable. The next attempt, "repeatedly join the two closest points that are not already
joined", is Kruskal in disguise and is actually correct; it just costs a 500,000-element sort. The
wasted work in both is recomputing distances that never change: the distance from a point to the
*tree* only ever shrinks, and only when the tree gains a member. That observation is Prim.

**State-wise dry run**
Input: `points = [[0,0],[2,2],[3,10],[5,2],[7,0]]`. All pairwise Manhattan distances, for following
the table:

```
       P0    P1    P2    P3    P4          P0=(0,0)  P1=(2,2)  P2=(3,10)
P0      -     4    13     7     7          P3=(5,2)  P4=(7,0)
P1      4     -     9     3     7
P2     13     9     -    10    14
P3      7     3    10     -     4
P4      7     7    14     4     -
```

| Step | chosen | cost paid | totalCost | cheapestReach after relaxing (P0..P4) | What happened |
|---|---|---|---|---|---|
| 1 | P0 | 0 | 0 | [ - , 4, 13, 7, 7] | Seeded the tree. Every point now knows its distance to P0 |
| 2 | P1 | 4 | 4 | [ - , - , 9, 3, 7] | P1 was cheapest at 4. Via P1, P2 drops 13->9 and P3 drops 7->3 |
| 3 | P3 | 3 | 7 | [ - , - , 9, - , 4] | P3 was cheapest at 3. Via P3, P4 drops 7->4; P2 stays 9 (P3->P2 is 10) |
| 4 | P4 | 4 | 11 | [ - , - , 9, - , - ] | P4 was cheapest at 4. P4->P2 is 14, no improvement |
| 5 | P2 | 9 | **20** | all in tree | Only P2 left, joined through P1 at cost 9 |

Answer: **20**. Step 5 closes the tree, and `totalCost` is the running sum of the "cost paid"
column: 0 + 4 + 3 + 4 + 9.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1135 — Connecting Cities With Minimum Cost**: edges given explicitly and the graph may be
  disconnected. Kruskal, then return -1 if `components != 1`.
- **LC 261 — Graph Valid Tree**: n-1 edges plus connected = tree, no weights.
- **LC 2685 — Count the Number of Complete Components**: same DSU bookkeeping, counting not summing.

---

## Q2. Which fibre runs are irreplaceable · LC 1489 — Find Critical and Pseudo-Critical Edges in MST

**The problem (as an interviewer would say it)**
You already have the campus wiring plan: a list of possible runs, each with a cost. Your manager wants
two things about every single run. First, which runs appear in *every* cheapest plan — those you must
protect, because losing one makes the whole build more expensive. Second, which runs appear in *at
least one* cheapest plan but are not mandatory — those you could use at no extra cost. Return the two
lists of indices.

**Input / Output**
- Input: `n` nodes, `edges` where `edges[i] = {u, v, weight}`
- Output: `{critical, pseudoCritical}`, both lists of original indices, any order
- Constraints: `2 <= n <= 100`, `1 <= edges.length <= min(200, n(n-1)/2)`, weights `1..1000`,
  no duplicate edges, no self loops, the graph is connected

**Example**
```
Input:  n = 5, edges = [[0,1,1],[1,2,1],[2,3,2],[0,3,2],[0,4,3],[3,4,3],[1,4,6]]
Output: [[0,1],[2,3,4,5]]
Why:    edges 0 and 1 are in every MST (weight 7). Edges 2,3 tie with each other and 4,5 tie with
        each other, so each of those four is in some MST but none is in all of them. Edge 6 is
        never in an MST.
```

**How to recognise it (under 2 minutes)**
- "in every MST" -> **critical**. Test by removing it: if the best tree gets worse, it was needed.
- "in at least one MST" -> **pseudo-critical**. Test by forcing it in: if the best tree containing it
  costs the same as the best tree overall, it belongs to some MST.
- Both definitions are already algorithms. No cleverness to find; the work is in the plumbing.
- `edges.length <= 200` and `n <= 100` -> `2 · 200` extra Kruskal runs of 200 edges is about 80,000
  DSU operations. Brute force is the intended solution, and saying so confidently is part of the
  answer.

**The idea in plain words**
Compute the baseline MST weight once. Then loop over the edges twice. To test critical, run Kruskal
with that edge banned: if the result is bigger than the baseline, or the graph could not be spanned
at all, every MST needed it. To test pseudo-critical, run Kruskal with that edge added before the
loop starts and then continue normally: if the total still equals the baseline, there is an MST that
uses it.

*Key insight:* an edge is critical exactly when removing it hurts, and pseudo-critical exactly when
forcing it does not. Critical edges also pass the force test, so check critical first and use
`else if` — that keeps the two lists disjoint, which is what the problem wants.

Two implementation details decide whether this passes:

1. **Sort a copy that carries the original index.** Build rows of `{weight, u, v, originalIndex}` so
   sorting cannot lose the answer's identity. Report `originalIndex`, never the sorted position.
2. **Treat "cannot span" as infinitely expensive.** A banned bridge leaves the graph in pieces, so
   return `Integer.MAX_VALUE` from that run and the plain `> baseWeight` compare catches it with no special
   case.

**Approach step by step**
1. Build `sortedEdges` of `{weight, u, v, originalIndex}` and sort ascending.
2. `baseWeight = mstWeight(no ban, no force)`.
3. For each position `p`: if `mstWeight(ban p) > baseWeight`, push `originalIndex` to `critical`.
4. Else if `mstWeight(force p) == baseWeight`, push it to `pseudoCritical`.
5. Return the two lists.

**Complexity**
- Time: O(E² α(V)) after an O(E log E) sort, because each of E edges triggers up to two O(E) DSU
  sweeps. With E ≤ 200 that is about 80,000 union/find calls.
- Space: O(V + E) for the DSU and the sorted copy.

**Edge cases to say out loud**
- A bridge is always critical, and the ban run must report "disconnected", not a smaller weight.
- Every edge weight equal (a cycle of equal weights) -> nothing is critical, everything on a cycle
  is pseudo-critical.
- `n == 2` with one edge -> that edge is critical, the pseudo list is empty.
- An edge that is in no MST at all (the 6-weight one above) lands in neither list — make sure your
  `else if` does not sweep it into pseudo-critical by accident.
- Critical and pseudo-critical must not overlap. `else if`, not two independent `if`s.
- The forced edge reappears in the main loop; `unite` returns false there and it is skipped for
  free, so no special case is needed.

**Java solution**
```java
class Solution {
    public List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
        final int edgeCount = edges.length;

        // Carry the original index through the sort, because that is what we must return.
        int[][] sortedEdges = new int[edgeCount][];
        for (int index = 0; index < edgeCount; ++index)
            sortedEdges[index] = new int[]{edges[index][2], edges[index][0], edges[index][1], index};
        // Lexicographic order on {weight, u, v, index}, like comparing tuples lexicographically.
        Arrays.sort(sortedEdges, Arrays::compare);

        int baseWeight = mstWeight(n, sortedEdges, -1, -1);
        List<Integer> critical = new ArrayList<>(), pseudoCritical = new ArrayList<>();

        for (int position = 0; position < edgeCount; ++position) {
            int originalIndex = sortedEdges[position][3];

            // Critical: without this edge the best tree costs more, or there is no tree at all.
            if (mstWeight(n, sortedEdges, position, -1) > baseWeight)
                critical.add(originalIndex);
            // Pseudo-critical: forcing it in costs nothing extra, so some MST contains it.
            // else-if keeps the lists disjoint, since a critical edge also passes this test.
            else if (mstWeight(n, sortedEdges, -1, position) == baseWeight)
                pseudoCritical.add(originalIndex);
        }
        return List.of(critical, pseudoCritical);
    }

    // Kruskal over sortedEdges, skipping bannedPosition and pre-accepting forcedPosition.
    // Returns Integer.MAX_VALUE when the graph cannot be spanned, so "worse than baseline" is one compare.
    private int mstWeight(int n, int[][] sortedEdges, int bannedPosition, int forcedPosition) {
        DisjointSet dsu = new DisjointSet(n);
        int total = 0;

        if (forcedPosition >= 0) {                    // pay for it up front, then carry on normally
            total += sortedEdges[forcedPosition][0];
            dsu.unite(sortedEdges[forcedPosition][1], sortedEdges[forcedPosition][2]);
        }
        for (int position = 0; position < sortedEdges.length; ++position) {
            if (position == bannedPosition) continue;
            if (dsu.unite(sortedEdges[position][1], sortedEdges[position][2]))
                total += sortedEdges[position][0];
        }
        return dsu.components == 1 ? total : Integer.MAX_VALUE;
    }
}
```

(`DisjointSet` is the class from §2.4. In an interview, write it once at the top and reuse it.)

**Brute force first, and the repeated work it exposes**
The literal reading of "in every MST" is: enumerate every spanning tree, keep the minimum-weight
ones, intersect their edge sets. A 100-node graph has astronomically many spanning trees, so that is
dead on arrival. The fix is not a better enumeration — it is realising that "in every MST" and "in
some MST" each collapse to a *single* MST computation with one edge constrained. The repeated work
you cut is the enumeration of trees that differ from the MST in ways the question never asked about.

**State-wise dry run**
Input: `n = 5`, `edges = [[0,1,1],[1,2,1],[2,3,2],[0,3,2],[0,4,3],[3,4,3],[1,4,6]]`

After sorting, `sortedEdges` positions are:

```
p0 = {1, 0,1, idx0}   p1 = {1, 1,2, idx1}   p2 = {2, 2,3, idx2}   p3 = {2, 0,3, idx3}
p4 = {3, 0,4, idx4}   p5 = {3, 3,4, idx5}   p6 = {6, 1,4, idx6}
```

Baseline run (no ban, no force):

| Step | edge considered | DSU state | mst_sum | Action |
|---|---|---|---|---|
| 1 | p0 (0,1,w1) | {0,1} {2} {3} {4} | 1 | merged, accept |
| 2 | p1 (1,2,w1) | {0,1,2} {3} {4} | 2 | merged, accept |
| 3 | p2 (2,3,w2) | {0,1,2,3} {4} | 4 | merged, accept |
| 4 | p3 (0,3,w2) | {0,1,2,3} {4} | 4 | same set, skip (heaviest on its cycle) |
| 5 | p4 (0,4,w3) | {0,1,2,3,4} | 7 | merged, accept — 4 edges, tree complete |
| 6 | p5 (3,4,w3) | {0,1,2,3,4} | 7 | same set, skip |
| 7 | p6 (1,4,w6) | {0,1,2,3,4} | 7 | same set, skip |

Answer: `baseWeight = 7`, and `components == 1` so the graph does span.

Now the per-edge verdicts. Two representative runs in full:

| Run | edge considered order | mst_sum at the end | Verdict |
|---|---|---|---|
| ban p0 | p1(1) p2(2) p3(2) p4(3) | 8 | 8 > 7 -> **idx0 is critical** |
| ban p2 | p0(1) p1(1) p3(2) p4(3) | 7 | not critical, fall through to the force test |
| force p2 | p2(2) then p0(1) p1(1) p4(3) | 7 | 7 == 7 -> **idx2 is pseudo-critical** |

The full sweep gives `critical = [0, 1]` and `pseudoCritical = [2, 3, 4, 5]`. Edge `idx6` (weight 6)
fails both tests: banning it changes nothing, and forcing it in costs `7 + 6 - 3 = 10 > 7`.

The structure to notice: `idx2` and `idx3` both weigh 2 and can replace each other, and `idx4` and
`idx5` both weigh 3 and can replace each other. Every pseudo-critical edge here is one half of a
tie — not a coincidence, see §4.4.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1697 — Checking Existence of Edge Length Limited Paths**: same sorted-edges + DSU sweep, but
  answering queries offline instead of judging edges.
- **LC 1579 — Remove Max Number of Edges to Keep Graph Fully Traversable**: two DSUs at once, greedy
  is "shared edges first" — the same "which edges are needed" flavour.
- **LC 1135 — Connecting Cities With Minimum Cost**: the plain Kruskal this problem calls 15 times.

---

## 6. Assigned problems — cue, variant, trap, follow-up

| LC | Cue in the statement | Variant | The trap | Follow-up they will ask |
|---|---|---|---|---|
| **1584** Min Cost to Connect All Points | "connect all points", cost is a formula not a list | Prim on an implicit complete graph, O(V²) array scan | building all 500k edges and sorting them, or reaching for a heap out of habit | "what if the graph were sparse?" -> Kruskal. "what if points were 3-D?" -> only the distance function changes |
| **1489** Critical and Pseudo-Critical Edges | "in every MST" / "in at least one MST" | Kruskal 2E+1 times, ban-one and force-one | losing the original index in the sort; forgetting that a banned bridge disconnects the graph; using two `if`s so the lists overlap | "is the MST unique?" -> pseudo list empty (§4.4). "second-best MST?" -> §4.3 |
| **3600** Maximize Spanning Tree Stability with Upgrades | "maximise the minimum strength", forced edges, k doublings | binary search the threshold + 3-pass DSU feasibility | not unioning forced edges inside the check; spending an upgrade on an edge that was already free; lower-biased midpoint with `low = middle` (infinite loop) | "what if an upgrade tripled instead of doubled?" -> only the `2 *` changes. "what if each upgrade had a cost and you had a budget?" -> now it is a knapsack, say so |
| **3613** Minimize Maximum Component Cost | "at most k connected components", "cost = max edge in the component" | Kruskal with the exit test moved to `components <= k` | returning the running sum instead of the last edge; missing `k == n` -> 0; assuming exactly k components when the problem says at most | "which edges do I actually cut?" -> the k-1 heaviest MST edges. "what if I wanted to minimise the total cost across components?" -> that is just the MST forest weight |

---

## 7. Tradeoffs and limitations

### 7.1 Prim vs Kruskal

| | Prim (heap) | Prim (O(V²) array) | Kruskal |
|---|---|---|---|
| Time | O(E log V) | O(V²) | O(E log E), sort-dominated |
| Space | O(V + E) | O(V) | O(V) plus the edge list |
| Input it wants | adjacency list | a distance function | a flat edge list |
| Dense graph, E ≈ V² | loses, heap holds O(V²) | **wins** (LC 1584: 3 ms vs 67 ms at V=1000) | loses, sorts V² items |
| Sparse graph | **wins** | wasteful | ties, and is shorter to write |
| Edges arrive as a stream | needs the whole adjacency first | needs all coordinates | **wins**, it is already a sorted sweep |
| Disconnected input | builds one component, silently wrong unless you loop over start nodes | same | **wins**, `components != 1` tells you immediately |
| Stop early for k clusters | awkward, tracks a growing frontier | awkward | **wins**, one changed condition (LC 3613) |
| Edges pre-sorted / weights are small ints | no benefit | no benefit | **wins**, counting sort makes it near-linear |
| Needs a DSU | no | no | yes |

Default choice for an interview: **Kruskal**, unless the graph is dense or handed to you as an
adjacency list. It is shorter, it detects disconnection for free, and it composes with every DSU
trick in file 06.

### 7.2 Where MST as a tool runs out

| Limitation | Overcome by |
|---|---|
| undirected only | directed needs Chu–Liu/Edmonds arborescence, O(V·E) — name it and stop (§4.8) |
| Kruskal cannot delete an edge | it is a DSU, so process deletions in reverse time as insertions |
| one MST is not all MSTs | ban-one / force-one per edge (LC 1489), which is O(E) MST builds |
| the MST does not give you distances | it minimises total weight, not any path length — §7.3 |
| "connect these k terminals only" | Steiner tree, NP-hard. MST over the terminals' pairwise shortest paths is the classic 2-approximation |
| a budget on the number of edges of some type | MST greedy breaks; matroid intersection or a Lagrangian on the weights, and say it is beyond scope |

### 7.3 MST is not the shortest-path tree (the classic trap)

Three nodes, three edges:

```
     0
   2/ \3
   /   \
  1--2--2        w(0,1)=2   w(1,2)=2   w(0,2)=3
```

- **MST** = `{0-1, 1-2}`, total weight **4**. It does not contain edge `0-2`.
- **Shortest-path tree from node 0**: `dist(1) = 2`, and `dist(2) = 3` via the direct edge, which
  beats 4 via node 1. So the SPT is `{0-1, 0-2}`, total weight **5**, and it *does* contain `0-2`.

Two different trees on the same graph. The MST wins on total weight (4 < 5); the SPT wins on
distance from the root (3 < 4). Neither implies the other.

Say it in one line: **MST minimises the sum of the edges it keeps; a shortest-path tree minimises
each node's distance from one chosen root.** If a problem says "from node 0", it is Dijkstra. If it
says "connect everything", it is MST.

The one genuine overlap is §4.6: for *bottleneck* objectives — maximise the minimum edge, minimise
the maximum edge — the MST, max-heap Dijkstra, and the sorted-DSU sweep all give the same answer,
because all three run the cut property with a different comparator. That trio is the highest-leverage
connection in this file: it links MST (here), minimax paths (file 04), and offline DSU queries
(file 06) into one idea.

---

*Verification note:* the C++ originals of the code blocks above were compiled and run
against the official LeetCode examples plus 400 randomised Prim-vs-Kruskal agreement trials, 2735
randomised LC 3600 cases cross-checked against a subset-enumeration brute force, the 1584 timing
comparison at n = 1000, and the second-best / uniqueness / SPT numbers quoted in §4 and §7.
All passed. This Java translation was not re-run.
