# 05 — Weighted Shortest Paths: Dijkstra, Bellman-Ford, Floyd-Warshall

Every problem in this file has weights that are not all equal. Unit-weight BFS, 0-1 BFS and the
minimax/maximin trio live in `04-bfs-shortest-paths.md`. The C++ originals of the solutions here were compiled
and run against the LeetCode examples; this Java translation was not re-run. Two blocks are
abbreviated and say so: the 2699 helper, whose body is the §2.1 Dijkstra verbatim, and the 1928 DP,
given as a recurrence.

Assigned: 743, 787, 1514, 1976, 1334, 1786, 2203, 2699, 1928, 499, 2976, 2977, 3387, 3650,
3419, 3342, 399.

---

## 1. Mini decision map

Read the statement. Take the FIRST branch that matches.

```
weights are not all equal
│
├─ all weights >= 0, one source, plain sum of weights ......... DIJKSTRA          O(E log V)
│    └─ answer is "when does the LAST node get it?" ........... Dijkstra, answer = max distTo[]   (743)
│
├─ some weight is NEGATIVE .................................... BELLMAN-FORD      O(V·E)
│    └─ need to know if a negative cycle exists ............... V-th round still relaxes => cycle
│
├─ "at most K edges" / "at most K stops" ...................... two legal fixes
│    ├─ BELLMAN-FORD run exactly K+1 rounds on a COPY ......... simplest to defend  (787)
│    └─ Dijkstra/BFS over the state (node, edgesUsed) ......... needed if you also want the path
│
├─ ALL PAIRS and V is small (<= ~400) ......................... FLOYD-WARSHALL    O(V^3)
│    └─ V too big, weights >= 0 ............................... Dijkstra from every node
│    └─ V too big and negatives present ....................... Johnson (reweight, then V x Dijkstra)
│
├─ graph is a DAG (prerequisites, strictly increasing values) . topo order, then relax forward
│                                                               only tractable route for LONGEST path
│
└─ the objective is NOT a sum of weights ...................... Dijkstra with a different combine
     ├─ maximise a PRODUCT of factors in (0,1] ............... max-heap on product         (1514)
     ├─ arrival time gated by an opening time ................ relax = max(now, open) + cost (3342)
     ├─ two competing costs (fee and time) ................... add the second cost as a state
     │                                                          dimension, or DP over it     (1928)
     └─ move is "roll until you hit a wall" .................. same Dijkstra, different neighbour
                                                                generator                    (499)
```

Rule for the last branch: whenever you change what "relax" means, you must **re-argue the
invariant out loud**. Dijkstra is only correct because extending a path never makes it better.
Say that sentence and then say why it still holds for your combine function.

Three shapes that look like shortest path and are not:

| Statement smells like | It is actually |
|---|---|
| "minimise the maximum edge on the path" | binary search + reachability, or DSU on sorted edges → file 04 |
| "count paths", "how many ways" | Dijkstra first, then a DP on the resulting DAG (1976, 1786) |
| "which single node/edge, if removed, ..." | not shortest path at all → bridges, file 09 |

---

## 2. The three core algorithms and their invariants

### 2.1 Dijkstra

**Invariant.** When a node is popped from the heap and the popped distance equals the recorded
`distTo[node]`, that value is final. It will never be lowered again.

**Why it holds.** Suppose node `u` is popped with value `d`. Any other route to `u` must leave
the settled set through some node `x` still in the heap, so that route costs at least
`distTo[x] >= d`, then adds more edges. Because every weight is `>= 0`, adding more edges never
lowers the total. So no route can beat `d`.

**Where it breaks.** One negative edge and the last sentence is false. A route can leave the
settled set at a larger value and then drop below `d`. Do not patch Dijkstra for negatives. Use
Bellman-Ford.

**Lazy deletion.** A binary heap cannot lower a key that is already inside it, so we push a new
entry and let the old one rot. The one line that makes this safe:

```java
if (dis > distTo[node]) continue;   // stale copy: a better distance was recorded after this push
```

Without that line the algorithm still returns the right answer, but it re-expands nodes and the
complexity argument falls apart. Say the line out loud when you write it.

```java
// Single-source Dijkstra. Returns distTo[], with INF for unreachable nodes.
// adjacency.get(node) holds {neighbour, weight} pairs.
static long[] dijkstra(int n, List<List<long[]>> adjacency, int source) {
    final long INF = Long.MAX_VALUE / 4;      // /4 so that INF + weight cannot overflow
    long[] distTo = new long[n];
    Arrays.fill(distTo, INF);

    // {distance, node}. The comparator makes it a MIN heap.
    PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
    distTo[source] = 0;
    heap.add(new long[]{0, source});

    while (!heap.isEmpty()) {
        long[] top = heap.poll();
        long dis = top[0];
        int node = (int) top[1];
        if (dis > distTo[node]) continue;     // lazy deletion of a stale heap entry

        for (long[] edge : adjacency.get(node)) {
            int neighbour = (int) edge[0];
            long weight = edge[1];
            if (dis + weight < distTo[neighbour]) {
                distTo[neighbour] = dis + weight;
                heap.add(new long[]{distTo[neighbour], neighbour});
            }
        }
    }
    return distTo;
}
```

Complexity: `O(E log V)` time because each edge can push at most one heap entry, `O(V + E)`
space.

Two habits that save you in an interview:

- Never relax out of a node whose distance is `INF`. Here it is impossible because we only relax
  popped nodes, and an `INF` node is never pushed. In Bellman-Ford you must guard it by hand.
- Early exit is allowed: if you only need one target, `return dis` the moment you pop it. The
  invariant is exactly what licenses that.

### 2.2 Bellman-Ford

**Invariant.** After round `i` of relaxing every edge, `distTo[v]` is the cost of the cheapest
walk from the source to `v` that uses **at most `i` edges**.

**Why `V-1` rounds are enough.** If there is no negative cycle, some shortest path is simple, so
it has at most `V-1` edges. Round `i` locks in all paths of length `i`, so after `V-1` rounds
everything is locked in.

**Negative cycle test.** Run one extra round. If any edge still relaxes, there is a walk with `V`
edges that beats every simple path. A walk with `V` edges on `V` nodes repeats a node, so it
contains a cycle, and that cycle must have negative total weight.

```java
// Bellman-Ford. Returns {-1} when a negative cycle is reachable from source.
static int[] bellmanFord(int n, int[][] edges, int source) {
    final int INF = 100000000;                // small enough that INF + weight cannot overflow
    int[] distTo = new int[n];
    Arrays.fill(distTo, INF);
    distTo[source] = 0;

    for (int round = 0; round < n - 1; ++round) {
        for (int[] edge : edges) {
            final int from = edge[0], to = edge[1], weight = edge[2];
            // The guard matters twice: it stops INF + weight from wrapping, and it stops an
            // unreachable node from handing out a fake finite distance.
            if (distTo[from] != INF && distTo[from] + weight < distTo[to])
                distTo[to] = distTo[from] + weight;
        }
    }

    // One more pass. Any relaxation now proves a negative cycle.
    for (int[] edge : edges) {
        final int from = edge[0], to = edge[1], weight = edge[2];
        if (distTo[from] != INF && distTo[from] + weight < distTo[to]) return new int[]{-1};
    }
    return distTo;
}
```

Complexity: `O(V·E)` time, `O(V)` space. Add an early exit when a round changes nothing; it turns
most real inputs into a couple of passes.

Two follow-ups you should have ready:

- *Report the cycle, not just its existence.* Keep `parent[]`. When the `V`-th round relaxes edge
  `(u,v)`, walk `parent` back from `v` `V` times to land inside the cycle, then walk until you
  return to that node.
- *Which nodes have distance negative-infinity?* Mark every node relaxed in round `V`, then run a
  BFS forward from those. Anything reachable from a negative cycle has no finite answer.

### 2.3 Floyd-Warshall

**The dp meaning.** `distTo[i][j]` after the `k` loop has finished value `k` is the shortest path
from `i` to `j` whose **intermediate** nodes all come from `{0, 1, ..., k}`. Endpoints do not
count as intermediates.

**The recurrence.** For the next allowed intermediate `k`, either you do not use it, or you go
`i -> k -> j`:

```
distTo[i][j] = min(distTo[i][j], distTo[i][k] + distTo[k][j])
```

**Why `k` must be the outermost loop.** `k` is the dimension of the dp. The `i` and `j` loops
just fill a table for a fixed `k`. Put `k` inside and you are asking for `i -> k -> j` using
intermediates you have not computed yet, and you never come back to fix it.

```java
// Correct. k is the OUTERMOST loop.
for (int k = 0; k < n; ++k)
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j)
            if (distTo[i][k] < INF && distTo[k][j] < INF)
                distTo[i][j] = Math.min(distTo[i][j], distTo[i][k] + distTo[k][j]);
```

**The bug, on a graph small enough to check by hand.** Four nodes, one path
`0 -> 3 -> 2 -> 1`, every weight 1. The true answer is `distTo[0][1] = 3`.

Now run the wrong order, `i` outermost and `k` innermost. Row 0 is only visited while `i == 0`,
and it is visited in order `j = 0, 1, 2, 3`:

| i | j | what the k loop can find | distTo[0][j] after |
|---|---|---|---|
| 0 | 1 | needs distTo[0][2], still INF | INF |
| 0 | 2 | distTo[0][3] + distTo[3][2] = 1 + 1 | 2 |
| 0 | 3 | direct edge | 1 |

`distTo[0][1]` was decided at `j = 1`, before `distTo[0][2]` existed, and `i` never returns to
row 0. Final answer: `INF`. Verified: correct order gives 3, wrong order gives INF.

Complexity: `O(V^3)` time, `O(V^2)` space. Handles negative edges. It does **not** handle negative
cycles, but it detects them: after the run, `distTo[i][i] < 0` for some `i` means a negative
cycle through `i`.

### 2.4 DAG relaxation

If the graph is a DAG, process nodes in topological order and relax forward. Each node is final
when you reach it because every predecessor is already done. `O(V+E)`, works with negatives, and
it is the only one of the four that gives you the **longest** path. Details in
`03-toposort.md`.

---

## 3. The variants, one by one

### 3.1 LC 743 — Network Delay Time · vanilla Dijkstra, answer is the max

A signal starts at node `k` and travels along directed links with travel times. Ask: when does
every node have it?

Vanilla Dijkstra. The only twist is the final line: the signal is done when the **slowest** node
receives it, so the answer is `max(distTo[1..n])`, and `-1` if any node is still `INF`.

```java
class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> adjacency = new ArrayList<>();
        for (int i = 0; i <= n; ++i) adjacency.add(new ArrayList<>());
        for (int[] time : times) adjacency.get(time[0]).add(new int[]{time[1], time[2]});

        final int INF = (int) 1e9;
        int[] delay = new int[n + 1];
        Arrays.fill(delay, INF);
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        delay[k] = 0;
        heap.add(new int[]{0, k});

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int current = top[0], node = top[1];
            if (current > delay[node]) continue;
            for (int[] edge : adjacency.get(node)) {
                int neighbour = edge[0], weight = edge[1];
                if (current + weight < delay[neighbour]) {
                    delay[neighbour] = current + weight;
                    heap.add(new int[]{delay[neighbour], neighbour});
                }
            }
        }
        // The broadcast finishes when the last node hears it.
        int slowest = 0;
        for (int node = 1; node <= n; ++node) slowest = Math.max(slowest, delay[node]);
        return slowest == INF ? -1 : slowest;
    }
}
```

Traps: nodes are 1-indexed, so size the arrays `n + 1`. Unreachable node means `-1`, not the
largest finite delay.

### 3.2 LC 787 — Cheapest Flights Within K Stops · the one where Dijkstra is wrong

**Why plain Dijkstra fails.** Dijkstra keeps one number per city, the cheapest fare found. Suppose
city `X` can be reached for 100 using 3 flights, or for 500 using 1 flight. Dijkstra records 100
and throws the 500 away. If the stop budget is 1, the 100 route is illegal and the only surviving
route was the one we discarded. The pruning rule "cheaper is always better" is false the moment a
second resource is being spent.

Two legal repairs. Both are in §5.1 with the full walkthrough; the Bellman one is the primary.

**Fix A — Bellman-Ford, `K+1` rounds, relaxing from a frozen copy.** Round `i` gives the cheapest
fare using at most `i` flights, which is exactly the budget the question hands you.

**Fix B — Dijkstra over the state `(city, flightsUsed)`.** Make the second resource part of the
node identity. Then "cheapest for this city AND this many flights" is a legitimate thing to keep.

```java
class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        List<List<int[]>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int[] flight : flights) adjacency.get(flight[0]).add(new int[]{flight[1], flight[2]});

        // A state is worth exploring only if it reaches this city with FEWER flights than any
        // state we have already popped. Cost order is handled by the heap, flights by this array.
        int[] fewestFlights = new int[n];
        Arrays.fill(fewestFlights, Integer.MAX_VALUE);
        PriorityQueue<int[]> heap = new PriorityQueue<>(
            Comparator.<int[]>comparingInt(a -> a[0]).thenComparingInt(a -> a[1]).thenComparingInt(a -> a[2]));
        heap.add(new int[]{0, src, 0});                 // {cost so far, city, flights used}

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int cost = top[0], city = top[1], used = top[2];
            if (city == dst) return cost;       // popped first => globally cheapest legal fare
            if (used > k || used >= fewestFlights[city]) continue;
            fewestFlights[city] = used;
            for (int[] f : adjacency.get(city)) heap.add(new int[]{cost + f[1], f[0], used + 1});
        }
        return -1;
    }
}
```

`used > k` is the right cut: `k` stops means at most `k + 1` flights, and a state that has already
taken `k + 1` flights cannot take another.

### 3.3 LC 1514 — Path with Maximum Probability · Dijkstra on a product

Maximise the product of edge probabilities. Swap the min-heap for a max-heap, initialise the
source at `1.0` and everything else at `0.0`, and relax with multiply instead of add.

**Why the invariant survives.** Dijkstra needs "extending a path never improves it". Every factor
is in `(0, 1]`, so multiplying by another factor can only shrink the product or leave it equal.
That is the same monotonicity that non-negative weights give you. Equivalently, take `-log` of
each probability and you are back to non-negative additive Dijkstra.

```java
class Solution {
    public double maxProbability(int n, int[][] edges, double[] succProb,
                                 int start_node, int end_node) {
        List<List<double[]>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int i = 0; i < edges.length; ++i) {
            adjacency.get(edges[i][0]).add(new double[]{edges[i][1], succProb[i]});
            adjacency.get(edges[i][1]).add(new double[]{edges[i][0], succProb[i]});
        }
        double[] best = new double[n];            // best known probability of reaching each node
        // MAX heap on probability, which is what we want
        PriorityQueue<double[]> heap = new PriorityQueue<>((a, b) -> Double.compare(b[0], a[0]));
        best[start_node] = 1.0;
        heap.add(new double[]{1.0, start_node});

        while (!heap.isEmpty()) {
            double[] top = heap.poll();
            double probability = top[0];
            int node = (int) top[1];
            if (node == end_node) return probability;
            if (probability < best[node]) continue;     // stale copy
            for (double[] edge : adjacency.get(node)) {
                int neighbour = (int) edge[0];
                double candidate = probability * edge[1];
                if (candidate > best[neighbour]) {
                    best[neighbour] = candidate;
                    heap.add(new double[]{candidate, neighbour});
                }
            }
        }
        return 0.0;                              // no route at all
    }
}
```

Traps: a probability of exactly 0 is a real edge, not an absent one, but it can never help so
nothing breaks. Unreachable means return `0.0`, not `-1`.

### 3.4 LC 1976 — Number of Ways to Arrive at Destination · Dijkstra plus a counter

Count the shortest paths, not just their length. Carry a second array `ways[]`. Two cases when
relaxing edge `node -> neighbour`:

- `candidate < distTo[neighbour]`: a strictly better distance. The old count is now about a route
  that is no longer shortest, so **replace**: `ways[neighbour] = ways[node]`.
- `candidate == distTo[neighbour]`: another way to tie the best distance, so **add**:
  `ways[neighbour] += ways[node]`.

**Why the count is right when the node is popped.** Dijkstra's invariant says the popped distance
is final. Every predecessor on a shortest path to `neighbour` has a strictly smaller distance, so
it was popped earlier, so its own count was already final when it contributed. Full code and dry
run in §5.2.

Traps: weights up to `1e9` with 200 nodes means distances up to `2e11`, so distances are
`long`. Counts are modulo `1e9 + 7`, distances are **not** — never take a modulo of a
distance or comparisons break.

### 3.5 LC 1334 — City With the Smallest Number of Reachable Neighbors · Floyd

`n <= 100`, and the question is about every city, so it is all-pairs. Floyd in five lines, then
count per row.

```java
class Solution {
    public int findTheCity(int n, int[][] edges, int distanceThreshold) {
        // Weights <= 1e4 and n <= 100, so a real distance never exceeds 1e6.
        // INF = 1e7 leaves room for INF + INF inside an int.
        final int INF = 10000000;
        int[][] distance = new int[n][n];
        for (int[] row : distance) Arrays.fill(row, INF);
        for (int city = 0; city < n; ++city) distance[city][city] = 0;
        for (int[] edge : edges) {
            // Parallel edges are legal: keep the cheapest.
            distance[edge[0]][edge[1]] = Math.min(distance[edge[0]][edge[1]], edge[2]);
            distance[edge[1]][edge[0]] = distance[edge[0]][edge[1]];
        }

        for (int k = 0; k < n; ++k)
            for (int i = 0; i < n; ++i)
                for (int j = 0; j < n; ++j)
                    distance[i][j] = Math.min(distance[i][j], distance[i][k] + distance[k][j]);

        int bestCity = -1, fewestReachable = n + 1;
        for (int city = 0; city < n; ++city) {
            int reachable = 0;
            for (int other = 0; other < n; ++other)
                if (other != city && distance[city][other] <= distanceThreshold) ++reachable;
            // "<=" instead of "<" is the whole tie-break: a later city with an equal count wins,
            // and later means larger index.
            if (reachable <= fewestReachable) { fewestReachable = reachable; bestCity = city; }
        }
        return bestCity;
    }
}
```

Traps: the tie goes to the **largest** index, which is one character of code. Do not count a city
as its own neighbour.

### 3.6 LC 1786 — Number of Restricted Paths · Dijkstra then DP on the induced DAG

A path from 1 to `n` is restricted when `distanceToLast` strictly decreases at every step. Two
phases:

1. Dijkstra from node `n` on the undirected graph, giving `distanceToLast[v]` for every `v`.
2. "Strictly decreasing" turns the graph into a DAG for free: you can only move to a smaller
   value, and you can never come back. Count paths on that DAG. Process nodes in increasing
   `distanceToLast`, which is also Dijkstra's pop order, so every neighbour you read is final.

```java
class Solution {
    public int countRestrictedPaths(int n, int[][] edges) {
        final int MOD = 1000000007;
        final long INF = Long.MAX_VALUE / 4;
        List<List<long[]>> adjacency = new ArrayList<>();
        for (int i = 0; i <= n; ++i) adjacency.add(new ArrayList<>());
        for (int[] edge : edges) {
            adjacency.get(edge[0]).add(new long[]{edge[1], edge[2]});
            adjacency.get(edge[1]).add(new long[]{edge[0], edge[2]});
        }

        // Phase 1: shortest distance from every node to node n. This is the §2.1 Dijkstra
        // with source = n, on the undirected graph, so distanceToLast[v] = dist(v, n).
        long[] distanceToLast = new long[n + 1];
        Arrays.fill(distanceToLast, INF);
        PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        distanceToLast[n] = 0;
        heap.add(new long[]{0, n});
        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            long current = top[0];
            int node = (int) top[1];
            if (current > distanceToLast[node]) continue;
            for (long[] edge : adjacency.get(node)) {
                int neighbour = (int) edge[0];
                long weight = edge[1];
                if (current + weight < distanceToLast[neighbour]) {
                    distanceToLast[neighbour] = current + weight;
                    heap.add(new long[]{distanceToLast[neighbour], neighbour});
                }
            }
        }

        // Phase 2: count paths on the "distance strictly decreases" DAG. Processing nodes in
        // increasing distanceToLast means every neighbour we read is already final.
        Integer[] order = new Integer[n];
        for (int node = 1; node <= n; ++node) order[node - 1] = node;
        Arrays.sort(order, (a, b) -> Long.compare(distanceToLast[a], distanceToLast[b]));

        long[] ways = new long[n + 1];
        ways[n] = 1;                              // one way to be at the destination: stay
        for (int node : order) {
            if (node == n) continue;
            for (long[] edge : adjacency.get(node)) {
                int neighbour = (int) edge[0];
                if (distanceToLast[neighbour] < distanceToLast[node])
                    ways[node] = (ways[node] + ways[neighbour]) % MOD;
            }
        }
        return (int) ways[1];
    }
}
```

Traps: run Dijkstra from `n`, not from 1, because the restriction is defined by distance **to**
`n`. Sorting by distance is what makes the second loop a valid DP; a plain `1..n` loop is wrong.

### 3.7 LC 2203 — Minimum Weighted Subgraph With Required Paths · three Dijkstras

Two sources must both reach one destination, and shared edges are paid for once. Full treatment in
§5.3. The shape:

1. Dijkstra from `src1` on the forward graph.
2. Dijkstra from `src2` on the forward graph.
3. Dijkstra from `dest` on the **reversed** graph, which gives `dest`-ward distances for free.

Answer is `min over meeting node of (fromSrc1 + fromSrc2 + toDest)`.

**Why a single meeting node is enough.** The cheapest legal subgraph is the union of a path from
`src1` and a path from `src2`. Once the two paths touch, there is no reason to separate again,
because from that point they both need to reach the same `dest` and the cheapest continuation is
the same for both. So the union is exactly three paths glued at one node.

### 3.8 LC 2699 — Modify Graph Edge Weights · Dijkstra as a subroutine, twice then incrementally

Edges with weight `-1` are yours to set, anywhere in `[1, 2e9]`. Make the shortest path from
`source` to `destination` exactly `target`.

The two-pass framing, which is what makes this tractable:

- Set every unknown to **1**. That is the shortest distance you could ever achieve. If it is
  already `> target`, no assignment helps. Return `{}`.
- Set every unknown to **BIG** (`2e9`, larger than any `target`). That effectively deletes them,
  leaving only fixed edges. If that distance is `< target`, some fixed-weight path already beats
  `target` and you cannot lengthen a fixed edge. Return `{}`.

Now the constructive part. Walk the unknown edges in order, setting each to 1 and re-measuring.
The measured distance only falls as you go. The moment it lands at or below `target`, that edge is
on the new shortest path (it was not before, because the distance was `> target` a moment ago), so
add the shortfall to that one edge and stop. Every remaining unknown stays at BIG, and no path
through a BIG edge can be shorter than `target`.

```java
class Solution {
    private static final long BIG = 2000000000L;   // legal, and always larger than target

    // Builds an undirected adjacency list from `edges` and runs the §2.1 Dijkstra,
    // returning distance[destination] (INF if unreachable).
    private static long shortestDistance(int n, int[][] edges, int source, int destination) {
        final long INF = Long.MAX_VALUE / 4;
        List<List<long[]>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int[] e : edges) {
            adjacency.get(e[0]).add(new long[]{e[1], e[2]});
            adjacency.get(e[1]).add(new long[]{e[0], e[2]});
        }
        long[] distance = new long[n];
        Arrays.fill(distance, INF);
        PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        distance[source] = 0;
        heap.add(new long[]{0, source});
        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            int node = (int) top[1];
            if (top[0] > distance[node]) continue;
            for (long[] edge : adjacency.get(node)) {
                int neighbour = (int) edge[0];
                if (top[0] + edge[1] < distance[neighbour]) {
                    distance[neighbour] = top[0] + edge[1];
                    heap.add(new long[]{distance[neighbour], neighbour});
                }
            }
        }
        return distance[destination];
    }

    public int[][] modifiedGraphEdges(int n, int[][] edges,
                                      int source, int destination, int target) {
        final int edgeCount = edges.length;
        boolean[] isUnknown = new boolean[edgeCount];
        int[][] answer = new int[edgeCount][];
        for (int i = 0; i < edgeCount; ++i) answer[i] = edges[i].clone();
        for (int i = 0; i < edgeCount; ++i)
            if (edges[i][2] == -1) { isUnknown[i] = true; answer[i][2] = (int) BIG; }

        // Lower bound check: even the cheapest assignment is too long.
        int[][] allSmallest = new int[edgeCount][];
        for (int i = 0; i < edgeCount; ++i) allSmallest[i] = answer[i].clone();
        for (int i = 0; i < edgeCount; ++i) if (isUnknown[i]) allSmallest[i][2] = 1;
        if (shortestDistance(n, allSmallest, source, destination) > target) return new int[0][];

        // Upper bound check: fixed edges alone already beat target.
        if (shortestDistance(n, answer, source, destination) < target) return new int[0][];

        for (int i = 0; i < edgeCount; ++i) {
            if (!isUnknown[i]) continue;
            answer[i][2] = 1;
            long reached = shortestDistance(n, answer, source, destination);
            if (reached <= target) {
                // This edge is on the new shortest path, and a shortest path is simple, so it
                // crosses the edge once. Adding the shortfall lifts that path to exactly target,
                // and every other path was already longer than target.
                answer[i][2] += (int) (target - reached);
                break;
            }
        }
        return shortestDistance(n, answer, source, destination) == target
               ? answer : new int[0][];
    }
}
```

Complexity: `O(E · E log V)` — one Dijkstra per unknown edge. With `E <= 100` that is nothing.

Traps: `BIG` must exceed `target` but stay within the legal weight range; `2e9` does both and
still fits in `int32`. Distances need `long` because a path of BIG edges overflows `int`. And
the final `== target` check is worth keeping as a cheap self-audit.

### 3.9 LC 1928 — Minimum Cost to Reach Destination in Time · two costs, one path

Minimise the total passing fee subject to total travel time `<= maxTime`. Two resources, so one of
them has to become a dimension.

The clean version is a DP over time. `minFee[time][node]` is the cheapest total fee to be standing
at `node` having spent exactly `time`. Time only moves forward, so this is a layered relaxation —
Bellman-Ford where the round index is the clock:

```
for time = 1 .. maxTime:
    for each road (from, to, cost) with cost <= time:
        minFee[time][to]   = min(minFee[time][to],   minFee[time-cost][from] + passingFees[to])
        minFee[time][from] = min(minFee[time][from], minFee[time-cost][to]   + passingFees[from])
```

Seed `minFee[0][0] = passingFees[0]`, guard both reads against `INF`, and the answer is
`min` over all `time` of `minFee[time][n-1]`. Complexity `O(maxTime · E)`, both `<= 1000`.

The Dijkstra version is the one to reach for when `maxTime` is large, and it turns on
**dominance**. Order the heap by fee. When you pop a state, every state popped before it had a fee
no larger. So this state is only useful if it arrived **sooner** than anything already seen at that
node — otherwise it is worse on both axes and can be dropped.

```java
class Solution {
    public int minCost(int maxTime, int[][] edges, int[] passingFees) {
        final int n = passingFees.length;
        List<List<int[]>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int[] edge : edges) {
            adjacency.get(edge[0]).add(new int[]{edge[1], edge[2]});
            adjacency.get(edge[1]).add(new int[]{edge[0], edge[2]});
        }
        int[] bestTime = new int[n];             // fastest arrival seen at this node so far
        Arrays.fill(bestTime, Integer.MAX_VALUE);
        PriorityQueue<int[]> heap = new PriorityQueue<>(
            Comparator.<int[]>comparingInt(a -> a[0]).thenComparingInt(a -> a[1]).thenComparingInt(a -> a[2]));
        heap.add(new int[]{passingFees[0], 0, 0});       // {fee, time, node}, ordered by fee
        bestTime[0] = 0;

        while (!heap.isEmpty()) {
            int[] top = heap.poll();
            int fee = top[0], time = top[1], node = top[2];
            if (node == n - 1) return fee;       // first pop of the target is the cheapest legal fee
            for (int[] edge : adjacency.get(node)) {
                int neighbour = edge[0], cost = edge[1];
                int nextTime = time + cost;
                // Dominated: the heap already gave us this node with a fee no larger and a time
                // no larger, so this state can never win.
                if (nextTime > maxTime || nextTime >= bestTime[neighbour]) continue;
                bestTime[neighbour] = nextTime;
                heap.add(new int[]{fee + passingFees[neighbour], nextTime, neighbour});
            }
        }
        return -1;
    }
}
```

Traps: you pay the fee for the starting city and for every city you enter, including the last.
Roads are undirected. Parallel roads with different times are legal, so do not deduplicate.

### 3.10 LC 499 — The Maze III · Dijkstra with rolling moves and a string tiebreak

A ball rolls until it hits a wall, or until it drops into the hole. Find the shortest route, and
among the shortest, the lexicographically smallest instruction string.

Two changes to Dijkstra, no change to the invariant:

- **Neighbour generation.** A neighbour is not an adjacent cell; it is wherever the ball comes to
  rest after rolling. Distance is the number of cells travelled. Still non-negative, so the
  invariant holds.
- **Tiebreak.** Put the path string in the heap key, after the distance. Order the four directions
  as `d, l, r, u` so their letters are already alphabetical. Then `tuple` comparison does the whole
  job: distance first, path second. Returning on **pop** of the hole is what guarantees you are
  returning the minimum on both keys.

```java
class Solution {
    // {cells rolled, path, row, col}, ordered by rolled then path (lexicographic) then position
    private record State(int rolled, String path, int row, int col) implements Comparable<State> {
        public int compareTo(State o) {
            if (rolled != o.rolled) return Integer.compare(rolled, o.rolled);
            int c = path.compareTo(o.path);
            if (c != 0) return c;
            if (row != o.row) return Integer.compare(row, o.row);
            return Integer.compare(col, o.col);
        }
    }

    public String findShortestWay(int[][] maze, int[] ball, int[] hole) {
        final int rows = maze.length, cols = maze[0].length;
        // Letters listed in alphabetical order so equal-distance paths compare correctly.
        final char[] letters = {'d', 'l', 'r', 'u'};
        final int[][] steps = {{1, 0}, {0, -1}, {0, 1}, {-1, 0}};
        PriorityQueue<State> heap = new PriorityQueue<>();
        heap.add(new State(0, "", ball[0], ball[1]));
        boolean[][] settled = new boolean[rows][cols];

        while (!heap.isEmpty()) {
            State top = heap.poll();
            int rolledSoFar = top.rolled(), row = top.row(), col = top.col();
            String path = top.path();
            if (row == hole[0] && col == hole[1]) return path;   // best distance, best string
            if (settled[row][col]) continue;
            settled[row][col] = true;

            for (int d = 0; d < 4; ++d) {
                char letter = letters[d];
                int[] step = steps[d];
                int nextRow = row, nextCol = col, rolled = 0;
                while (true) {
                    int tryRow = nextRow + step[0], tryCol = nextCol + step[1];
                    if (tryRow < 0 || tryRow >= rows || tryCol < 0 || tryCol >= cols) break;
                    if (maze[tryRow][tryCol] == 1) break;
                    nextRow = tryRow;
                    nextCol = tryCol;
                    ++rolled;
                    if (nextRow == hole[0] && nextCol == hole[1]) break;   // drops in, stops here
                }
                if (rolled == 0) continue;       // already against a wall in this direction
                if (!settled[nextRow][nextCol])
                    heap.add(new State(rolledSoFar + rolled, path + letter, nextRow, nextCol));
            }
        }
        return "impossible";
    }
}
```

Traps: the hole stops the roll mid-flight, so the check goes **inside** the rolling loop. A
direction that moves zero cells is not a move. Compare with LC 505, which is the same rolling
Dijkstra without the string, and LC 490, which is the same thing unweighted.

### 3.11 LC 2976 / 2977 — Minimum Cost to Convert String · all-pairs on a tiny alphabet

**2976, single characters.** The nodes are the 26 letters, the conversions are directed edges, and
each position of the string is an independent query. That is all-pairs on 26 nodes, so Floyd.

```java
class Solution {
    public long minimumCost(String source, String target, char[] original,
                            char[] changed, int[] cost) {
        final long INF = Long.MAX_VALUE / 4;
        long[][] distance = new long[26][26];
        for (long[] row : distance) Arrays.fill(row, INF);
        for (int letter = 0; letter < 26; ++letter) distance[letter][letter] = 0;
        for (int i = 0; i < cost.length; ++i) {
            int from = original[i] - 'a', to = changed[i] - 'a';
            // The same conversion can be listed twice at different prices. Keep the cheaper.
            distance[from][to] = Math.min(distance[from][to], (long) cost[i]);
        }

        for (int k = 0; k < 26; ++k)
            for (int i = 0; i < 26; ++i)
                for (int j = 0; j < 26; ++j)
                    if (distance[i][k] + distance[k][j] < distance[i][j])
                        distance[i][j] = distance[i][k] + distance[k][j];

        long total = 0;
        for (int i = 0; i < source.length(); ++i) {
            int from = source.charAt(i) - 'a', to = target.charAt(i) - 'a';
            if (distance[from][to] >= INF) return -1;     // one impossible position kills it all
            total += distance[from][to];
        }
        return total;
    }
}
```

**2977, whole substrings.** Same graph idea, two extra layers. Nodes are now the distinct strings
appearing in `original` or `changed`, at most 200 of them, so Floyd still fits. On top of that,
the string must be **cut** into non-overlapping pieces, which is a linear DP.

`dp[i]` is the cheapest way to fix `source[i..]`. From position `i` you either leave the character
alone when it already matches, or replace a chunk of some length that appears in the conversion
list.

```java
// Sketch. Three stages, each one already familiar.
class Solution {
    public long minimumCost(String source, String target, String[] original,
                            String[] changed, int[] cost) {
        final long INF = Long.MAX_VALUE / 4;

        // (1) Number every distinct string in original ∪ changed. At most 200 nodes.
        Map<String, Integer> id = new HashMap<>();
        for (String word : original) id.putIfAbsent(word, id.size());
        for (String word : changed) id.putIfAbsent(word, id.size());

        // (2) Floyd over those nodes, exactly as in 2976. Also record which chunk LENGTHS
        //     can ever be replaced: only the ones the input actually mentions.
        final int nodes = id.size();
        long[][] distance = new long[nodes][nodes];
        for (long[] row : distance) Arrays.fill(row, INF);
        for (int node = 0; node < nodes; ++node) distance[node][node] = 0;
        TreeSet<Integer> lengths = new TreeSet<>();
        for (int i = 0; i < cost.length; ++i) {
            int from = id.get(original[i]), to = id.get(changed[i]);
            distance[from][to] = Math.min(distance[from][to], (long) cost[i]);
            lengths.add(original[i].length());
        }
        for (int k = 0; k < nodes; ++k)
            for (int i = 0; i < nodes; ++i)
                for (int j = 0; j < nodes; ++j)
                    if (distance[i][k] + distance[k][j] < distance[i][j])
                        distance[i][j] = distance[i][k] + distance[k][j];

        // (3) Linear DP over the cut. dp[i] = cheapest fix of source[i..n-1].
        //     Either the character already matches and is free, or a whole chunk is converted.
        final int n = source.length();
        long[] dp = new long[n + 1];
        Arrays.fill(dp, INF);
        dp[n] = 0;
        for (int i = n - 1; i >= 0; --i) {
            if (source.charAt(i) == target.charAt(i) && dp[i + 1] < INF) dp[i] = dp[i + 1];
            for (int length : lengths) {
                if (i + length > n || dp[i + length] >= INF) continue;
                Integer fromId = id.get(source.substring(i, i + length));
                Integer toId = id.get(target.substring(i, i + length));
                if (fromId == null || toId == null) continue;
                long step = distance[fromId][toId];
                if (step >= INF) continue;
                dp[i] = Math.min(dp[i], step + dp[i + length]);
            }
        }
        return dp[0] >= INF ? -1 : dp[0];
    }
}
```

Traps: the chunk lengths come only from the input, so collect them instead of trying all lengths.
A matching character is free but a matching chunk still costs its conversion price, so keep both
transitions. In production you would replace `substring` with a rolling hash or a trie.

### 3.12 LC 3387 — Maximize Amount After Two Days of Conversions · product on a tiny graph

Two separate rate graphs, one for each day. Each listed pair also gives you the inverse at
`1/rate`. The problem promises no profitable cycle, so a plain DFS that keeps the best amount per
currency terminates.

The move that makes this easy: do not search day 2 from every candidate currency. Search day 2
**backwards** from the starting currency once. That gives, for every currency `c`, how much of the
starting currency one unit of `c` becomes.

```java
class Solution {
    private record Rate(String to, double rate) {}

    // best[currency] = most of that currency you can hold. No profitable cycle exists, so the
    // "already richer here" guard is enough to terminate.
    private void explore(String node, double amount,
                         Map<String, List<Rate>> adjacency,
                         Map<String, Double> best) {
        Double found = best.get(node);
        if (found != null && found >= amount) return;
        best.put(node, amount);
        for (Rate r : adjacency.getOrDefault(node, List.of()))
            explore(r.to(), amount * r.rate(), adjacency, best);
    }

    public double maxAmount(String initialCurrency, List<List<String>> pairs1,
                            double[] rates1, List<List<String>> pairs2,
                            double[] rates2) {
        Map<String, List<Rate>> dayOne = new HashMap<>(), dayTwoReversed = new HashMap<>();
        for (int i = 0; i < pairs1.size(); ++i) {
            dayOne.computeIfAbsent(pairs1.get(i).get(0), k -> new ArrayList<>()).add(new Rate(pairs1.get(i).get(1), rates1[i]));
            dayOne.computeIfAbsent(pairs1.get(i).get(1), k -> new ArrayList<>()).add(new Rate(pairs1.get(i).get(0), 1.0 / rates1[i]));
        }
        // Day 2 with every arc flipped. Walking a -> b here means "b converts into a on day 2",
        // so a walk out of initialCurrency answers "what is one unit of c worth in the end?".
        for (int i = 0; i < pairs2.size(); ++i) {
            dayTwoReversed.computeIfAbsent(pairs2.get(i).get(1), k -> new ArrayList<>()).add(new Rate(pairs2.get(i).get(0), rates2[i]));
            dayTwoReversed.computeIfAbsent(pairs2.get(i).get(0), k -> new ArrayList<>()).add(new Rate(pairs2.get(i).get(1), 1.0 / rates2[i]));
        }
        Map<String, Double> afterDayOne = new HashMap<>(), backToStart = new HashMap<>();
        explore(initialCurrency, 1.0, dayOne, afterDayOne);
        explore(initialCurrency, 1.0, dayTwoReversed, backToStart);

        double answer = 1.0;                     // doing nothing is always allowed
        for (Map.Entry<String, Double> e : afterDayOne.entrySet()) {
            Double found = backToStart.get(e.getKey());
            if (found != null) answer = Math.max(answer, e.getValue() * found);
        }
        return answer;
    }
}
```

Checked by hand on `EUR`, day 1 `EUR->USD 2`, `USD->JPY 3`, day 2 `JPY->USD 4`, `USD->CHF 5`,
`CHF->EUR 6`: day 1 gets 6 JPY, day 2 turns 1 JPY into 120 EUR, so 720.

Traps: seed the answer at `1.0` so "hold and do nothing" is covered. A currency that only exists
on one of the two days contributes nothing. With a bigger graph this becomes max-product Dijkstra
or Floyd with `max` and `*`.

### 3.13 LC 3650 — Minimum Cost Path with Edge Reversals · two arcs per edge

A directed edge `u -> v` of weight `w` can be walked forwards for `w`, or backwards for `2w`.
There is no state to track and no reason to model "reversing" as an action: build both arcs up
front and run one ordinary Dijkstra.

```java
class Solution {
    public int minCost(int n, int[][] edges) {
        List<List<long[]>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int[] edge : edges) {
            final int from = edge[0], to = edge[1];
            final long weight = edge[2];
            adjacency.get(from).add(new long[]{to, weight});          // walk it the way it points
            adjacency.get(to).add(new long[]{from, 2 * weight});      // walk it against the arrow
        }
        final long INF = Long.MAX_VALUE / 4;
        long[] distance = new long[n];
        Arrays.fill(distance, INF);
        PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        distance[0] = 0;
        heap.add(new long[]{0, 0});
        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            long current = top[0];
            int node = (int) top[1];
            if (current > distance[node]) continue;
            if (node == n - 1) return (int) current;
            for (long[] edge : adjacency.get(node)) {
                int neighbour = (int) edge[0];
                long weight = edge[1];
                if (current + weight < distance[neighbour]) {
                    distance[neighbour] = current + weight;
                    heap.add(new long[]{distance[neighbour], neighbour});
                }
            }
        }
        return -1;
    }
}
```

Traps: both arc weights are non-negative, so nothing about Dijkstra needs re-arguing — say that
out loud. Do not add a "reversals used" dimension; there is no budget on them.

### 3.14 LC 3419 — Minimize the Maximum Edge Weight · binary search, and a constraint that is free

Keep a subset of directed edges so that every node can reach node 0 and no node has out-degree
above `threshold`. Minimise the largest kept weight.

**The out-degree constraint never binds.** If every node can reach 0 using only edges of weight
`<= W`, then run a traversal backwards from 0 and keep, for each node, the single edge it was
discovered through. That is one outgoing edge per node, so out-degree 1, and `threshold >= 1`
always. So the answer only depends on `W`.

That reduces the problem to: smallest `W` such that every node reaches 0 using edges `<= W`.
Feasibility is monotone in `W`, so binary search it, and check by walking the **reversed** graph
out of node 0.

```java
class Solution {
    public int minMaxWeight(int n, int[][] edges, int threshold) {
        // Reverse every arc: a walk from node 0 in the reversed graph visits exactly the nodes
        // that can REACH node 0 in the original.
        List<List<int[]>> reversedAdjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) reversedAdjacency.add(new ArrayList<>());
        int heaviest = 0;
        for (int[] edge : edges) {
            reversedAdjacency.get(edge[1]).add(new int[]{edge[0], edge[2]});
            heaviest = Math.max(heaviest, edge[2]);
        }
        if (heaviest == 0 || !everyNodeReachesZero(n, reversedAdjacency, heaviest)) return n == 1 ? 0 : -1;

        int low = 1, high = heaviest;
        while (low < high) {
            int middle = low + (high - low) / 2;
            if (everyNodeReachesZero(n, reversedAdjacency, middle)) high = middle; else low = middle + 1;
        }
        return low;
    }

    private boolean everyNodeReachesZero(int n, List<List<int[]>> reversedAdjacency, int limit) {
        boolean[] visited = new boolean[n];
        ArrayDeque<Integer> pending = new ArrayDeque<>();
        pending.add(0);
        visited[0] = true;
        int seen = 1;
        while (!pending.isEmpty()) {
            int node = pending.poll();
            for (int[] e : reversedAdjacency.get(node)) {
                int previous = e[0], weight = e[1];
                if (weight > limit || visited[previous]) continue;
                visited[previous] = true;
                ++seen;
                pending.add(previous);
            }
        }
        return seen == n;
    }
}
```

Complexity: `O((V + E) log W)`.

Traps: `threshold` is a distractor — state that and move on, it is the whole insight. Check
`heaviest` for feasibility before binary searching, or the search returns a number for an
impossible input.

### 3.15 LC 3342 — Minimum Time to Reach Last Room II · parity instead of a state dimension

Each room opens at `moveTime[row][col]`, and moves cost 1, 2, 1, 2, ... alternating. It looks like
you need `(row, col, movesMade % 2)` as the state. You do not.

**Key insight:** every move changes `row + col` by exactly one, so the number of moves made so far
always has the same parity as `row + col`. Leaving an even cell costs 1; leaving an odd cell costs
2. The parity is already in the coordinates.

```java
class Solution {
    public int minTimeToReach(int[][] moveTime) {
        final int rows = moveTime.length, cols = moveTime[0].length;
        final long INF = Long.MAX_VALUE / 4;
        long[][] arrival = new long[rows][cols];
        for (long[] r : arrival) Arrays.fill(r, INF);
        // {time, row, col}
        PriorityQueue<long[]> heap = new PriorityQueue<>(
            Comparator.<long[]>comparingLong(a -> a[0]).thenComparingLong(a -> a[1]).thenComparingLong(a -> a[2]));
        arrival[0][0] = 0;
        heap.add(new long[]{0, 0, 0});
        final int[] rowStep = {1, -1, 0, 0};
        final int[] colStep = {0, 0, 1, -1};

        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            long time = top[0];
            int row = (int) top[1], col = (int) top[2];
            if (row == rows - 1 && col == cols - 1) return (int) time;
            if (time > arrival[row][col]) continue;

            // Moves cost 1,2,1,2,... and move count has the parity of row+col.
            final long moveCost = ((row + col) % 2 == 0) ? 1 : 2;
            for (int direction = 0; direction < 4; ++direction) {
                int nextRow = row + rowStep[direction], nextCol = col + colStep[direction];
                if (nextRow < 0 || nextRow >= rows || nextCol < 0 || nextCol >= cols) continue;
                // Wait for the room to open, then pay for the move itself.
                long start = Math.max(time, (long) moveTime[nextRow][nextCol]);
                long nextTime = start + moveCost;
                if (nextTime < arrival[nextRow][nextCol]) {
                    arrival[nextRow][nextCol] = nextTime;
                    heap.add(new long[]{nextTime, nextRow, nextCol});
                }
            }
        }
        return -1;
    }
}
```

**Why the invariant survives the waiting rule.** Relaxation is
`max(arrivalTime, openTime) + moveCost`, which is non-decreasing in `arrivalTime`. Arriving
earlier is never worse, so a settled node never improves. That is the same property non-negative
weights give you. Same argument covers LC 3341, 2577 and 2050 — cross-reference `04`.

Traps: waiting is free and unbounded, so `max` rather than "abort if closed". Times exceed `int`
range in the worst case, so use `long` inside.

### 3.16 LC 399 — Evaluate Division · a weighted graph where the weight is a ratio

`a / b = 2` is an edge `a -> b` with weight 2 and an edge `b -> a` with weight `1/2`. A query is a
walk, and the answer is the product along it. Any traversal works because the input is promised
consistent — there is no shortest path here, just reachability with a product.

```java
class Solution {
    private record Rate(String to, double ratio) {}

    private boolean search(String node, String goal, double product,
                           Map<String, List<Rate>> adjacency,
                           Set<String> visited, double[] answer) {
        if (node.equals(goal)) { answer[0] = product; return true; }
        visited.add(node);
        for (Rate r : adjacency.getOrDefault(node, List.of())) {
            if (visited.contains(r.to())) continue;
            if (search(r.to(), goal, product * r.ratio(), adjacency, visited, answer)) return true;
        }
        return false;
    }

    public double[] calcEquation(List<List<String>> equations, double[] values,
                                 List<List<String>> queries) {
        Map<String, List<Rate>> adjacency = new HashMap<>();
        for (int i = 0; i < equations.size(); ++i) {
            adjacency.computeIfAbsent(equations.get(i).get(0), k -> new ArrayList<>()).add(new Rate(equations.get(i).get(1), values[i]));
            adjacency.computeIfAbsent(equations.get(i).get(1), k -> new ArrayList<>()).add(new Rate(equations.get(i).get(0), 1.0 / values[i]));
        }
        double[] answers = new double[queries.size()];
        int index = 0;
        for (List<String> query : queries) {
            // An unseen variable is -1 even for the query "x / x".
            if (!adjacency.containsKey(query.get(0)) || !adjacency.containsKey(query.get(1))) {
                answers[index++] = -1.0;
                continue;
            }
            Set<String> visited = new HashSet<>();
            double[] result = {-1.0};
            if (!search(query.get(0), query.get(1), 1.0, adjacency, visited, result)) result[0] = -1.0;
            answers[index++] = result[0];
        }
        return answers;
    }
}
```

The **weighted DSU** version answers each query in near-constant time, which is the follow-up when
the interviewer says "now there are a million queries". Store, for each node, its value measured
in units of its root. Path compression folds ratios as it flattens. Full DSU treatment in
`06-dsu.md`.

```java
class WeightedDisjointSet {
    private Map<String, String> parent = new HashMap<>();
    private Map<String, Double> valueInParentUnits = new HashMap<>();   // this node measured in units of its parent

    // Result of find: the root, and this node measured in units of the root.
    record Found(String root, double value) {}

    public void add(String node) {
        if (parent.containsKey(node)) return;
        parent.put(node, node);
        valueInParentUnits.put(node, 1.0);
    }
    public boolean contains(String node) { return parent.containsKey(node); }

    // Returns {root, this node measured in units of the root}.
    public Found find(String node) {
        if (parent.get(node).equals(node)) return new Found(node, 1.0);
        Found p = find(parent.get(node));
        parent.put(node, p.root());                                   // path compression
        valueInParentUnits.merge(node, p.value(), (x, y) -> x * y);   // fold the parent's ratio in
        return new Found(p.root(), valueInParentUnits.get(node));
    }

    public void unite(String a, String b, double aOverB) {
        add(a); add(b);
        Found fa = find(a);
        Found fb = find(b);
        if (fa.root().equals(fb.root())) return;
        // a = aOverRootA * rootA and b = bOverRootB * rootB, and a = aOverB * b.
        // Solve for rootA in units of rootB.
        parent.put(fa.root(), fb.root());
        valueInParentUnits.put(fa.root(), aOverB * fb.value() / fa.value());
    }
}
```

Then a query is `rootA == rootB ? aOverRoot / bOverRoot : -1.0`.

Traps: `"x" / "x"` is `-1` when `x` never appeared, and `1.0` when it did. Do not divide by a
value of zero — the constraints forbid it, but say so.

---

## 4. The follow-up ladder

An interviewer who gives you 743 will not stop there. This is the order they climb, with the
change each rung actually requires.

| Rung | Ask | What changes |
|---|---|---|
| 1 | shortest distance | plain Dijkstra |
| 2 | **give me the path** | `parent[node]` set whenever you lower `distTo[node]`; walk it back from the target and reverse |
| 3 | **how many shortest paths** | `ways[]`: replace on `<`, add on `==` (1976) |
| 4 | **second-shortest** | keep `best[node]` and `secondBest[node]`; push when a value beats either; pop the target the second time |
| 5 | **K shortest** | allow up to `K` pops per node, collecting distances (Eppstein). Loopless simple paths need Yen: repeatedly ban one edge of the current best and re-run |
| 6 | **at most K edges** | Dijkstra's single number per node is no longer sufficient — Bellman rounds or a `(node, edges)` state (787) |
| 7 | **negative edges appear** | Dijkstra's proof cites non-negativity, so it dies. Bellman-Ford, `O(V·E)` |
| 8 | **is there a negative cycle** | one extra Bellman round; any relaxation proves it |
| 9 | **name the cycle** | `parent[]` from the relaxing edge, step back `V` times to land inside the cycle, then walk until you repeat |
| 10 | **all pairs** | `V <= 400` → Floyd `O(V^3)`. Sparse and non-negative → `V` × Dijkstra `O(V·E log V)`. Negatives → Johnson |
| 11 | **edges keep arriving** | with an existing Floyd table, a new edge `(u,v,w)` costs only `O(V^2)`: for all `i,j` try `d[i][u] + w + d[v][j]`. This is exactly LC 3243 |
| 12 | **edges get removed** | no incremental trick. Rebuild, or reverse time so deletions become insertions (see `06-dsu.md`) |

Two of these deserve a sentence you can say verbatim.

**Johnson's algorithm**, for all-pairs with negative edges on a sparse graph. Add a virtual node
with a zero-weight edge to every node. Bellman-Ford from it gives a potential `h[v]`. Reweight
every edge to `w' = w + h[u] - h[v]`, which is provably non-negative and preserves which paths are
shortest. Now run Dijkstra from every node. `O(V·E log V)` instead of `O(V^3)`.

**SPFA**, the queue-based Bellman-Ford. Only re-relax out of nodes whose distance actually changed.
Fast in practice, but the worst case is still `O(V·E)` and adversarial graphs hit it. Mention it as
a constant-factor optimisation, never as a complexity improvement.

---

## 5. Three worked examples

### 5.1 Booking a flight with a layover budget · LC 787 — Cheapest Flights Within K Stops

**The problem (as an interviewer would say it)**
You are building fare search for a travel site. You have a list of one-way flights, each with an
origin airport, a destination airport, and a price. A customer wants to fly from one city to
another and is willing to put up with at most a fixed number of layovers. Find the cheapest total
fare that respects the layover limit. Return `-1` if no itinerary fits.

**Input / Output**
- Input: `n` (airports, labelled `0..n-1`), `flights[i] = [from, to, price]`, `src`, `dst`, `k`
- Output: cheapest total price using at most `k` intermediate stops, or `-1`
- Constraints: `1 <= n <= 100`, `0 <= flights.length <= n*(n-1)/2`, `1 <= price <= 10^4`,
  `0 <= k < n`

**Example**
```
Input:  n = 4, flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], src = 0, dst = 3, k = 1
Output: 700
Why:    0 -> 1 -> 3 costs 700 and uses 1 stop. The cheaper 0 -> 1 -> 2 -> 3 costs 400 but uses 2.
```

**How to recognise it (under 2 minutes)**
- "at most K stops" → a second resource is being spent alongside cost. One number per node is no
  longer enough.
- "cheapest" with positive prices → the base family is Dijkstra, but the base family is wrong here.
- `k` stops means `k + 1` flights. Convert it immediately, out loud, before writing any code.
- `n <= 100` → `O(V·E)` is free, so Bellman-Ford costs you nothing.

**The idea in plain words**
Bellman-Ford's rounds already count edges. After round `i`, every recorded fare uses at most `i`
flights. So run exactly `k + 1` rounds and read the answer off `cost[dst]`. Nothing else is needed.

The one thing you must get right is that a round must not chain. If you relax in place, a fare that
was written earlier **in this round** can be extended again in the same round, so a single round
quietly adds two flights. Fix it by reading from a frozen copy of the previous round and writing
into a fresh array.

*Key insight:* Dijkstra's pruning rule is "a cheaper fare to this city dominates a costlier one".
With a stop budget that rule is false: `X` reachable for 100 with 3 flights and 500 with 1 flight,
budget 1 stop, and the 500 route is the only legal one. Either count edges explicitly
(Bellman-Ford) or put the count into the node identity.

**Approach step by step**
1. Set `cost[src] = 0` and every other city to `INF`.
2. Repeat `k + 1` times: copy `cost` into `next`.
3. For each flight `(from, to, price)`, if `cost[from]` is finite, try
   `next[to] = min(next[to], cost[from] + price)`.
4. Replace `cost` with `next`. The copy is what caps this round at one extra flight.
5. Return `cost[dst]`, or `-1` if it is still `INF`.

**Complexity**
- Time: `O(k · E)` because each of `k + 1` rounds touches every flight once.
- Space: `O(n)` for the two fare arrays.

**Edge cases to say out loud**
- `k = 0` → only direct flights are legal, so exactly one round runs.
- `src == dst` → answer 0, and the loop leaves `cost[src]` at 0.
- No itinerary at all → `cost[dst]` stays `INF`, return `-1`.
- A cycle in the flight graph (here `0 -> 1 -> 2 -> 0`) is harmless: prices are positive, and the
  round cap stops it being walked anyway.
- Skip relaxing from an `INF` city. Without the guard, `INF + price` is both an overflow and a
  fabricated fare.

**Java solution**
```java
class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        final int INF = (int) 1e9;
        int[] cost = new int[n];
        Arrays.fill(cost, INF);
        cost[src] = 0;

        // k stops == k+1 flights, so k+1 rounds. After round i, every fare in cost[]
        // uses at most i+1 flights.
        for (int round = 0; round <= k; ++round) {
            int[] next = cost.clone();          // frozen snapshot of the previous round
            for (int[] flight : flights) {
                final int from = flight[0], to = flight[1], price = flight[2];
                if (cost[from] == INF) continue;              // never relax out of an unreached city
                next[to] = Math.min(next[to], cost[from] + price); // read cost, write next: no chaining
            }
            cost = next;
        }
        return cost[dst] == INF ? -1 : cost[dst];
    }
}
```

**State-wise dry run**
Input: `n = 4`, `flights = [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]`, `src = 0`,
`dst = 3`, `k = 1`.

| Step | Round | Flight | `cost[from]` read | Write into `next` | `next[]` after |
|---|---|---|---|---|---|
| start | — | — | — | `cost = [0, INF, INF, INF]` | — |
| 1 | 0 | 0→1 (100) | 0 | `next[1] = min(INF, 100)` | `[0, 100, INF, INF]` |
| 2 | 0 | 1→2 (100) | INF | skipped | `[0, 100, INF, INF]` |
| 3 | 0 | 2→0 (100) | INF | skipped | `[0, 100, INF, INF]` |
| 4 | 0 | 1→3 (600) | INF | skipped (reads `cost[1]`, not `next[1]`) | `[0, 100, INF, INF]` |
| 5 | 0 | 2→3 (200) | INF | skipped | `[0, 100, INF, INF]` |
| — | 0 end | — | — | `cost = [0, 100, INF, INF]` — all fares use ≤ 1 flight | — |
| 6 | 1 | 0→1 (100) | 0 | `next[1] = min(100, 100)` | `[0, 100, INF, INF]` |
| 7 | 1 | 1→2 (100) | 100 | `next[2] = min(INF, 200)` | `[0, 100, 200, INF]` |
| 8 | 1 | 2→0 (100) | INF | skipped | `[0, 100, 200, INF]` |
| 9 | 1 | 1→3 (600) | 100 | `next[3] = min(INF, 700)` | `[0, 100, 200, **700**]` |
| 10 | 1 | 2→3 (200) | INF | skipped (`cost[2]` is INF this round) | `[0, 100, 200, 700]` |
| — | 1 end | — | — | `cost = [0, 100, 200, 700]` — all fares use ≤ 2 flights | — |

Answer: **700**. Step 10 is the row that proves the copy is load-bearing. `next[2]` became 200 at
step 7, but step 10 reads `cost[2]`, which is still `INF`. If we had relaxed in place, step 10
would have written `next[3] = 400` — a three-flight itinerary, illegal at `k = 1`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 743 — Network Delay Time**: no stop budget, so plain Dijkstra; the answer is the max
  distance rather than one node's.
- **LC 1928 — Minimum Cost to Reach Destination in Time**: the budget is time rather than a count,
  so the round index becomes the clock.
- **LC 2093 — Minimum Recolors / cheapest path with discounts**: same trick with a discount counter
  as the second dimension.

---

### 5.2 Counting equally fast delivery routes · LC 1976 — Number of Ways to Arrive at Destination

**The problem (as an interviewer would say it)**
A courier fleet operates between depots joined by two-way roads, and each road has a fixed drive
time. Dispatch always sends a van along a route that takes the least total time from depot 0 to the
final depot. Management wants to know how many distinct fastest routes exist, so they can spread
the load across them. Return that count modulo `10^9 + 7`.

**Input / Output**
- Input: `n` (depots `0..n-1`), `roads[i] = [u, v, time]`, two-way
- Output: number of shortest-time routes from 0 to `n-1`, modulo `10^9 + 7`
- Constraints: `1 <= n <= 200`, `1 <= time <= 10^9`, at most one road per pair, graph connected

**Example**
```
Input:  n = 5, roads = [[0,1,1],[0,2,1],[1,3,1],[2,3,1],[3,4,2]]
Output: 2
Why:    shortest time is 4, achieved by 0-1-3-4 and 0-2-3-4.
```

**How to recognise it (under 2 minutes)**
- "how many" plus "shortest" → Dijkstra first, then a counting DP layered on top of it.
- Weights up to `10^9` with 200 depots → distances reach `2 * 10^11`, so `long` distances.
- Answer is asked modulo a prime → only the **counts** get the modulo, never the distances.
- Roads are two-way → build both directions.

**The idea in plain words**
Run Dijkstra normally, and carry a second array `ways[]` alongside `distTo[]`. When you relax an
edge into `neighbour` there are exactly two interesting outcomes. If the new distance is strictly
smaller, everything you had counted for `neighbour` was about a route that is no longer fastest, so
throw it away and copy the predecessor's count. If the new distance ties the current best, you have
found extra fastest routes, so add the predecessor's count on.

*Key insight:* the count is finalised at the same moment the distance is. Every predecessor on a
shortest route to `v` has a strictly smaller distance, so Dijkstra popped it earlier, so its count
was already final when it handed a contribution over. That is the same invariant, reused — no
second pass and no topological sort needed.

**Approach step by step**
1. Build the undirected adjacency list.
2. `distTo[0] = 0`, `ways[0] = 1`, everything else `INF` and 0.
3. Pop the smallest `(distance, node)`. Skip it if the popped distance is stale.
4. For each neighbour, compute `candidate = distance + weight`.
5. `candidate < distTo[neighbour]` → overwrite distance, set `ways[neighbour] = ways[node]`, push.
6. `candidate == distTo[neighbour]` → `ways[neighbour] += ways[node]`, take the modulo, do **not**
   push.
7. Return `ways[n-1]`.

**Complexity**
- Time: `O(E log V)` because the counter costs nothing on top of Dijkstra.
- Space: `O(V + E)` for the graph, the two arrays and the heap.

**Edge cases to say out loud**
- `n = 1` → the source is the destination, answer 1, handled by `ways[0] = 1`.
- Two depots and one road → answer 1.
- A tie discovered **after** a node is settled must still be added; that is why the `==` branch
  lives in the relaxation and not behind the stale-copy check on `node`.
- The modulo goes on `ways` only. Reducing a distance modulo anything corrupts every comparison.
- `distTo` must be `long`. With `int`, `1e9` weights overflow silently and the counts come out
  attached to the wrong distances.

**Java solution**
```java
class Solution {
    public int countPaths(int n, int[][] roads) {
        final int MOD = 1000000007;
        final long INF = Long.MAX_VALUE / 4;
        List<List<long[]>> adjacency = new ArrayList<>();
        for (int i = 0; i < n; ++i) adjacency.add(new ArrayList<>());
        for (int[] road : roads) {
            adjacency.get(road[0]).add(new long[]{road[1], road[2]});
            adjacency.get(road[1]).add(new long[]{road[0], road[2]});
        }

        long[] distance = new long[n];
        Arrays.fill(distance, INF);
        long[] ways = new long[n];
        PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        distance[0] = 0;
        ways[0] = 1;                          // exactly one way to be standing at the start
        heap.add(new long[]{0, 0});

        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            long current = top[0];
            int node = (int) top[1];
            if (current > distance[node]) continue;        // stale heap entry

            for (long[] edge : adjacency.get(node)) {
                int neighbour = (int) edge[0];
                long candidate = current + edge[1];
                if (candidate < distance[neighbour]) {
                    // Strictly faster: every route counted before is obsolete, so replace.
                    distance[neighbour] = candidate;
                    ways[neighbour] = ways[node];
                    heap.add(new long[]{candidate, neighbour});
                } else if (candidate == distance[neighbour]) {
                    // Another way to tie the best time, so add. No push: the distance is unchanged.
                    ways[neighbour] = (ways[neighbour] + ways[node]) % MOD;
                }
            }
        }
        return (int) (ways[n - 1] % MOD);
    }
}
```

**State-wise dry run**
Input: `n = 5`, `roads = [[0,1,1],[0,2,1],[1,3,1],[2,3,1],[3,4,2]]`

| Step | Popped | Edge relaxed | candidate vs `distance[nb]` | `distance[]` | `ways[]` | What happened |
|---|---|---|---|---|---|---|
| 0 | — | — | — | `[0,∞,∞,∞,∞]` | `[1,0,0,0,0]` | Source seeded with one route |
| 1 | (0,0) | 0→1 | 1 < ∞ | `[0,1,∞,∞,∞]` | `[1,1,0,0,0]` | Better: replace, `ways[1] = ways[0]` |
| 2 | (0,0) | 0→2 | 1 < ∞ | `[0,1,1,∞,∞]` | `[1,1,1,0,0]` | Better: replace, push (1,2) |
| 3 | (1,1) | 1→0 | 2 > 0 | unchanged | unchanged | Worse, ignored |
| 4 | (1,1) | 1→3 | 2 < ∞ | `[0,1,1,2,∞]` | `[1,1,1,1,0]` | Better: replace, `ways[3] = 1` |
| 5 | (1,2) | 2→0 | 2 > 0 | unchanged | unchanged | Worse, ignored |
| 6 | (1,2) | 2→3 | 2 **==** 2 | unchanged | `[1,1,1,**2**,0]` | Tie: add, `ways[3] = 1 + 1`. No push |
| 7 | (2,3) | 3→1 | 3 > 1 | unchanged | unchanged | Worse, ignored |
| 8 | (2,3) | 3→2 | 3 > 1 | unchanged | unchanged | Worse, ignored |
| 9 | (2,3) | 3→4 | 4 < ∞ | `[0,1,1,2,4]` | `[1,1,1,2,**2**]` | Better: replace, `ways[4] = ways[3] = 2` |
| 10 | (4,4) | 4→3 | 6 > 2 | unchanged | unchanged | Worse, heap empties |

Answer: **2**. Step 6 is the whole problem: depot 3 is reachable in time 2 two different ways, and
step 9 carries that 2 forward wholesale because depot 4 hangs off depot 3 by a single road.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1786 — Number of Restricted Paths**: Dijkstra from the far end, then count on the
  "distance strictly decreases" DAG.
- **LC 2045 — Second Minimum Time to Reach Destination**: same skeleton with `best`/`secondBest`
  per node instead of a counter.
- **LC 1039 / 2192**: counting on a DAG once the ordering already exists — the second half of this
  problem without the Dijkstra.

---

### 5.3 Two trucks, one warehouse · LC 2203 — Minimum Weighted Subgraph With the Required Paths

**The problem (as an interviewer would say it)**
Two depots each need to send a truck to the same warehouse over a network of one-way roads, and
each road costs a fixed amount to open. If both trucks drive down the same road you only pay to
open it once. Choose the cheapest set of roads to open such that both depots can reach the
warehouse. Return the total cost, or `-1` if it cannot be done.

**Input / Output**
- Input: `n` (nodes `0..n-1`), `edges[i] = [from, to, weight]` directed, `src1`, `src2`, `dest`
- Output: minimum total weight of a subgraph in which both `src1` and `src2` reach `dest`, or `-1`
- Constraints: `3 <= n <= 10^5`, `0 <= edges.length <= 10^5`, `1 <= weight <= 10^5`

**Example**
```
Input:  n = 6,
        edges = [[0,2,2],[0,5,6],[1,0,3],[1,4,5],[2,1,1],[2,3,3],[2,3,4],[3,4,2],[4,5,1]],
        src1 = 0, src2 = 1, dest = 5
Output: 9
Why:    open 1->0 (3), 0->5 (6). Truck 1 drives 0->5. Truck 2 drives 1->0->5, reusing 0->5.
```

**How to recognise it (under 2 minutes)**
- "shared roads are paid once" → you are choosing a **subgraph**, not two independent paths. Adding
  the two shortest paths and calling it done is the wrong answer.
- Two sources and one destination → three distance arrays, not one.
- "one-way roads" plus "reach `dest`" → you need distances **into** a node, which means reversing
  the graph.
- `n` and `E` up to `10^5` → Dijkstra, not Floyd. Three Dijkstras is still `O(E log V)`.

**The idea in plain words**
Think about what the cheapest subgraph looks like. Both trucks must arrive at `dest`. Follow truck
1's route and truck 2's route forward until the first node they share; call it the meeting node.
After that node, both trucks want to get to `dest` as cheaply as possible, and the cheapest way is
the same for both, so there is no reason for them to ever split again. So the optimal subgraph is
three paths glued together: `src1 -> meet`, `src2 -> meet`, and `meet -> dest`.

That makes the answer a minimum over one variable. Compute the three distance arrays and try every
node as the meeting point.

*Key insight:* `meet -> dest` is a distance **into** `dest`, which Dijkstra does not give you.
Reverse every arc and run Dijkstra out of `dest` on the reversed graph; the result for node `v` is
exactly the shortest `v -> dest` distance in the original. One extra adjacency list, no new
algorithm.

**Approach step by step**
1. Build `forward` adjacency and `backward` adjacency (every arc flipped) in the same loop.
2. `fromSrc1 = dijkstra(forward, src1)`.
3. `fromSrc2 = dijkstra(forward, src2)`.
4. `toDest = dijkstra(backward, dest)`.
5. For every node, if all three values are finite, take the sum.
6. Return the smallest sum, or `-1` if none was finite.

**Complexity**
- Time: `O(E log V)` because three Dijkstras is a constant factor.
- Space: `O(V + E)` for the two adjacency lists and three distance arrays.

**Edge cases to say out loud**
- The meeting node can be `src1`, `src2` or `dest` itself. The loop covers all of them because the
  distance from a node to itself is 0 — do not special-case them.
- `src1 == src2` → the loop naturally returns one shared path, counted once plus zero.
- Any node where one of the three is `INF` must be skipped, not summed. `3 * INF` overflows and
  becomes a small positive number, which is exactly how this problem silently returns a wrong
  answer.
- Answer is up to `3 * 10^5 * 10^5 = 3 * 10^10`, so the return type is `long`. Cast the edge
  weight before adding.
- Parallel arcs like `2->3` at both 3 and 4 are legal; Dijkstra handles them with no dedup.

**Java solution**
```java
class Solution {
    private static long[] dijkstra(int n, List<List<long[]>> adjacency, int source) {
        final long INF = Long.MAX_VALUE / 4;
        long[] distance = new long[n];
        Arrays.fill(distance, INF);
        PriorityQueue<long[]> heap = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        distance[source] = 0;
        heap.add(new long[]{0, source});
        while (!heap.isEmpty()) {
            long[] top = heap.poll();
            long current = top[0];
            int node = (int) top[1];
            if (current > distance[node]) continue;
            for (long[] edge : adjacency.get(node)) {
                int neighbour = (int) edge[0];
                long weight = edge[1];
                if (current + weight < distance[neighbour]) {
                    distance[neighbour] = current + weight;
                    heap.add(new long[]{distance[neighbour], neighbour});
                }
            }
        }
        return distance;
    }

    public long minimumWeight(int n, int[][] edges, int src1, int src2, int dest) {
        List<List<long[]>> forward = new ArrayList<>(), backward = new ArrayList<>();
        for (int i = 0; i < n; ++i) { forward.add(new ArrayList<>()); backward.add(new ArrayList<>()); }
        for (int[] edge : edges) {
            forward.get(edge[0]).add(new long[]{edge[1], edge[2]});
            backward.get(edge[1]).add(new long[]{edge[0], edge[2]});   // every arc flipped
        }
        long[] fromSrc1 = dijkstra(n, forward, src1);
        long[] fromSrc2 = dijkstra(n, forward, src2);
        // Dijkstra on the reversed graph out of dest gives, for each node, its distance TO dest.
        long[] toDest = dijkstra(n, backward, dest);

        final long INF = Long.MAX_VALUE / 4;
        long best = INF;
        for (int meeting = 0; meeting < n; ++meeting) {
            // Skip before summing: three INF values would overflow into a small number.
            if (fromSrc1[meeting] >= INF || fromSrc2[meeting] >= INF || toDest[meeting] >= INF)
                continue;
            best = Math.min(best, fromSrc1[meeting] + fromSrc2[meeting] + toDest[meeting]);
        }
        return best >= INF ? -1 : best;
    }
}
```

**State-wise dry run**
Input: the example above. First, Dijkstra from `src1 = 0` on the forward graph.

| Step | Popped `(dist, node)` | Edges relaxed | `distTo[]` after | Heap after |
|---|---|---|---|---|
| 0 | — | seed | `[0, ∞, ∞, ∞, ∞, ∞]` | `(0,0)` |
| 1 | (0, 0) | 0→2 = 2, 0→5 = 6 | `[0, ∞, 2, ∞, ∞, 6]` | `(2,2) (6,5)` |
| 2 | (2, 2) | 2→1 = 3, 2→3 = 5 (the 3-arc beats the 4-arc) | `[0, 3, 2, 5, ∞, 6]` | `(3,1) (5,3) (6,5)` |
| 3 | (3, 1) | 1→0 = 6 ✗, 1→4 = 8 | `[0, 3, 2, 5, 8, 6]` | `(5,3) (6,5) (8,4)` |
| 4 | (5, 3) | 3→4 = 7 < 8 | `[0, 3, 2, 5, 7, 6]` | `(6,5) (7,4) (8,4)` |
| 5 | (6, 5) | no outgoing arcs | unchanged | `(7,4) (8,4)` |
| 6 | (7, 4) | 4→5 = 8 > 6 ✗ | unchanged | `(8,4)` |
| 7 | (8, 4) | stale: 8 > `distTo[4]` = 7, skipped | unchanged | empty |

`fromSrc1 = [0, 3, 2, 5, 7, 6]`. Step 7 is the lazy-deletion line earning its keep.

The other two runs give `fromSrc2 = [3, 0, 5, 8, 5, 6]` and, on the reversed graph out of node 5,
`toDest = [6, 6, 6, 3, 1, 0]`. Now sweep the meeting node:

| Meeting node | `fromSrc1` | `fromSrc2` | `toDest` | Total | Note |
|---|---|---|---|---|---|
| 0 | 0 | 3 | 6 | **9** | trucks meet at depot 0, then share `0->5` |
| 1 | 3 | 0 | 6 | **9** | mirror image: meet at depot 1, share `1->0->5` |
| 2 | 2 | 5 | 6 | 13 | detour through 2 costs more than it shares |
| 3 | 5 | 8 | 3 | 16 | worst option |
| 4 | 7 | 5 | 1 | 13 | shares only the final `4->5` |
| 5 | 6 | 6 | 0 | 12 | meeting at the warehouse shares nothing |

Answer: **9**. The last row is the one to point at: meeting only at `dest` is exactly "two
independent shortest paths", and it costs 12. Sharing the `0->5` road knocks 3 off.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1976 / 1786**: the reversed-graph Dijkstra trick, reused to get distances *to* a node.
- **LC 2359 — Minimum Distance from Two Nodes to a Common Node**: same "meet at one node" sweep on
  a functional graph, no weights.
- **LC 1129 / 2477**: meet-in-the-middle sums over a shared node, different graph shapes.

---

## 6. Assigned problems: cue → variant → trap → follow-up

| LC | Cue in the statement | Variant to reach for | The trap | Likely follow-up |
|---|---|---|---|---|
| 743 | "how long until all nodes receive the signal" | vanilla Dijkstra, answer = `max distTo[]` | 1-indexed nodes; unreachable means `-1`, not the largest finite delay | reconstruct the broadcast tree; what if a link goes down |
| 787 | "at most K stops" | Bellman-Ford, `K+1` rounds on a copy | relaxing in place chains two flights in one round; `k` stops = `k+1` flights | give the itinerary; budget on total duration instead (→ 1928) |
| 1514 | "probability of success", product of factors | max-heap Dijkstra on a product | must re-argue the invariant: factors in `(0,1]` are what make it work | why not `-log` and additive Dijkstra; unreachable returns `0.0` |
| 1976 | "how many shortest routes" | Dijkstra + `ways[]`: replace on `<`, add on `==` | modulo the counts only, never the distances; `long` distances | list the routes; second-shortest instead (→ 2045) |
| 1334 | "for every city, count neighbours within a threshold" | Floyd, `V <= 100` | tie goes to the **largest** index; `INF + INF` must fit the type | `V = 10^5`: switch to `V ×` Dijkstra; add negative weights |
| 1786 | "distance to the last node strictly decreases" | Dijkstra from `n`, then count on the induced DAG | run it from `n`, not from 1; iterate in distance order, not `1..n` | why is the induced graph acyclic; longest restricted path |
| 2203 | two sources, one destination, shared edges paid once | three Dijkstras, sweep the meeting node | `3 × INF` overflows into a small positive; meeting node may be an endpoint | three sources; output the chosen edge set |
| 2699 | some weights are `-1` and you assign them | Dijkstra twice for the bounds, then one edge at a time | `BIG` must exceed `target` and stay legal; distances need `long` | make it exactly `target` with the fewest edges changed |
| 1928 | fee to minimise, time as a hard cap | DP over time, or Dijkstra with dominance | two resources; the start city's fee is charged too | maximise something instead; `maxTime` up to `10^9` |
| 499 | ball rolls until it hits a wall, tie on the path string | Dijkstra, neighbours are resting places, path in the heap key | the hole stops the roll **mid**-flight; order directions `d,l,r,u` | LC 505 (distance only), LC 490 (unweighted) |
| 2976 | per-character conversion costs | Floyd on 26 nodes | duplicate conversions at different prices — keep the cheapest | do it for substrings (→ 2977) |
| 2977 | substring conversions, non-overlapping | Floyd on ≤ 200 string nodes + linear DP over the cut | collect chunk lengths from the input; a matching chunk still costs | replace `substring` with a trie or rolling hash |
| 3387 | maximise a product across two separate days | DFS with best-per-node, day 2 searched **backwards** | seed the answer at `1.0`; each pair also gives the inverse rate | prove no profitable cycle; scale to a large graph |
| 3650 | an edge may be walked backwards at `2w` | build both arcs, one plain Dijkstra | do not add a "reversals used" dimension — there is no budget | limit reversals to `K` (that *does* need a state) |
| 3419 | minimise the max weight, out-degree `<= threshold` | binary search + reverse BFS from node 0 | `threshold` never binds — say why; check feasibility before searching | make the constraint real: out-degree exactly 1 |
| 3342 | move costs alternate 1, 2, 1, 2 | Dijkstra; parity comes from `row + col` | do not add a parity dimension; `long` for the clock | LC 3341 (fixed cost 1); costs cycle with period 3 |
| 399 | `a / b = 2`, answer a ratio query | product along any path, DFS or weighted DSU | `"x"/"x"` is `-1` when `x` never appeared, `1.0` when it did | a million queries → weighted DSU; detect inconsistent input |

---

## 7. Tradeoffs and limitations

| Tool | Time | Space | Negatives | All pairs | When it is the WRONG choice | How to overcome |
|---|---|---|---|---|---|---|
| Dijkstra (binary heap) | `O(E log V)` | `O(V+E)` | **no** | one source only | any negative edge; a second resource is being budgeted | Bellman-Ford for negatives; expand the state to `(node, resource)` for budgets |
| Dijkstra with a modified combine | `O(E log V)` | `O(V+E)` | n/a | one source | the combine is not monotone, so "extending never improves" fails | prove monotonicity first; if it fails, fall back to DP over the extra dimension |
| Bellman-Ford | `O(V·E)` | `O(V)` | **yes**, and detects negative cycles | one source | large sparse graph with no negatives — it is just slow Dijkstra | early exit when a round changes nothing; use Dijkstra when weights are `>= 0` |
| Bellman-Ford, `K` rounds on a copy | `O(K·E)` | `O(V)` | yes | one source | you also need the path, or `K` is huge | `(node, edgesUsed)` state Dijkstra gives the path; large `K` means the cap is not really binding |
| Floyd-Warshall | `O(V^3)` | `O(V^2)` | yes (no negative cycles) | **yes** | `V ≳ 500`; also `O(V^2)` memory at `V = 10^5` is impossible | `V ×` Dijkstra when weights are `>= 0`; Johnson when negatives are present |
| Topological relaxation | `O(V+E)` | `O(V)` | yes | one source | the graph has a cycle | condense SCCs into a DAG of components, then relax that (file 09) |
| `V ×` Dijkstra | `O(V·E log V)` | `O(V+E)` | no | yes | negatives present; or the graph is dense, where Floyd's cache behaviour wins | Johnson: reweight with Bellman-Ford potentials, then this |
| Johnson | `O(V·E log V)` | `O(V+E)` | yes | yes | small `V` — Floyd is five lines and needs no potentials | only reach for it when `V` is large **and** negatives exist |
| SPFA (queued Bellman-Ford) | `O(V·E)` worst case | `O(V)` | yes | one source | you need a worst-case guarantee; adversarial graphs hit the bound | present it as a constant-factor win only, never as better complexity |

Three sentences worth memorising:

- **Dijkstra's proof is the only thing that matters.** "Popped with its recorded distance means
  final, because every weight is non-negative." If you change the weights or the combine function,
  restate that sentence with your version and check it still parses.
- **Bellman-Ford's round index is a resource counter.** That is why it, and not Dijkstra, is the
  natural answer to "at most K edges".
- **Floyd's `k` is a dp dimension, not a helper loop.** Outermost, always.

Cross-references: unit-weight and 0-1 BFS, plus the minimax/maximin trio, are in
`04-bfs-shortest-paths.md`. Weighted DSU (the fast route for 399) is in `06-dsu.md`. SCC
condensation, needed when a "DAG" turns out to have cycles, is in `09-euler-bridges-scc.md`.
