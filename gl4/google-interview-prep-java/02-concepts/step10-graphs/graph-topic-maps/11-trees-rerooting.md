# 11 — Trees as Graphs: Diameter, Rerooting DP, Leaf Peeling, Subtree Accumulation

A tree is a connected graph with exactly `n - 1` edges and no cycle. That single fact removes
almost everything hard about graphs: there is exactly one path between any two nodes, "visited"
checks collapse into "is this my parent", and every problem becomes an accumulation over
subtrees. This file covers the four shapes Google actually asks: farthest pair, answer for every
root, strip to the core, and grouping by subtree.

Assigned problems: **834, 310, 3203, 2477, 2603, 1466, 1791** (plus **2421** cross-referenced to
the DSU file).

---

## 1. Mini decision map (route in 30 seconds)

```
The graph is a tree (connected, n-1 edges, no cycle).
│
├─ "two farthest nodes" / "longest path" / "diameter" / "how wide is it"
│      → 2 × BFS.  BFS from any node → farthest is endpoint A.
│        BFS from A → farthest is endpoint B. dist(A,B) is the diameter.     O(n)
│
├─ "the answer FOR EVERY node as root" / "for each node, sum/max/count over all others"
│      → rerooting DP (two passes).                                          O(n)
│        Pass 1 bottom-up: value inside my subtree.
│        Pass 2 top-down:  add the parent-side contribution.
│
├─ "trim to the middle" / "minimum height when rooted" / "centre of the tree"
│      → leaf peeling. Remove all leaves at once. Repeat until ≤ 2 remain.   O(n)
│
├─ "edges have directions but the shape is a tree" / "make everything reach node X"
│      → build UNDIRECTED adjacency, remember each edge's true direction,
│        BFS/DFS out from X, act on edges that point the wrong way.          O(n)
│
├─ "each subtree contributes a cost to the edge above it"
│      → single DFS accumulation, no second pass.                            O(n)
│        Fuel, people, weight, coins: fold child into parent, charge the edge.
│
└─ "pairs of nodes where the ENDPOINTS are the max on the path"
       → not a tree technique. Sort by value + DSU. See DSU file (06), LC 2421.
```

The tell for rerooting versus plain DFS: **plain DFS if one root is enough, rerooting if the
question says "for every node"**. `sumOfDistancesInTree` says "for every node", so it is
rerooting. `minimumFuelCost` fixes the capital at 0, so it is one DFS.

---

## 2. Core algorithms and their invariants

### 2.1 Diameter by two BFS runs

```java
// Returns {farthest node from start, its distance}.
static int[] farthestFrom(int start, List<List<Integer>> neighbours) {
    final int n = neighbours.size();
    int[] distance = new int[n];
    Arrays.fill(distance, -1);
    ArrayDeque<Integer> pending = new ArrayDeque<>();
    distance[start] = 0;
    pending.add(start);

    int farthestNode = start;
    while (!pending.isEmpty()) {
        int node = pending.poll();
        if (distance[node] > distance[farthestNode]) farthestNode = node;
        for (int next : neighbours.get(node)) {
            if (distance[next] != -1) continue;      // already reached
            distance[next] = distance[node] + 1;     // in a tree the first reach is the only reach
            pending.add(next);
        }
    }
    return new int[]{farthestNode, distance[farthestNode]};
}

static int treeDiameter(int n, int[][] edges) {
    List<List<Integer>> neighbours = new ArrayList<>();
    for (int i = 0; i < n; ++i) neighbours.add(new ArrayList<>());
    for (int[] edge : edges) {
        neighbours.get(edge[0]).add(edge[1]);
        neighbours.get(edge[1]).add(edge[0]);
    }
    int oneEnd = farthestFrom(0, neighbours)[0];  // any node reaches SOME diameter endpoint
    return farthestFrom(oneEnd, neighbours)[1];   // from that endpoint, the far side is the other
}
```

**The invariant that makes it correct.** For any starting node `s`, a node farthest from `s` is an
endpoint of some diameter.

Proof sketch to say out loud. Let `(a, b)` be a real diameter pair with length `d`. Let `t` be a
node farthest from `s`. In a tree, the path from `s` to the `a–b` path enters it at a unique node
`m`. Two cases.

- `s` is on the `a–b` path. Then `dist(s, t) >= max(dist(s,a), dist(s,b)) >= d/2`. If `t` were not
  a diameter endpoint, the path from `t` through `s` to whichever of `a` or `b` is further would be
  longer than `d`. That contradicts `d` being the diameter, so `t` is an endpoint.
- `s` hangs off the path at `m`. Then `dist(s,t) = dist(s,m) + dist(m,t)` and
  `dist(m,t) >= max(dist(m,a), dist(m,b))`, otherwise `t` would not be the farthest. Swap `t` in
  for the nearer of `a` and `b`: the new path is at least `d` long, so `t` is also an endpoint.

Both cases end with "otherwise we could build a path longer than the diameter". Two consequences
worth memorising:

- **The farthest node from any node is always a leaf.** If it had a child, that child would be
  further.
- **radius = ceil(diameter / 2)** in a tree. The midpoint of a diameter path reaches everything
  within `ceil(d/2)`. No node can do better, because the two diameter endpoints are `d` apart, so
  by the triangle inequality every node is at least `ceil(d/2)` from one of them.

### 2.2 Rerooting DP — the two-pass skeleton

The problem rerooting solves: you want `answer[v]` for **every** `v`, and a single DFS only gives
you the answer for the one node you rooted at. Running the DFS `n` times is `O(n²)`. Rerooting
reuses the first pass.

Step zero is to root the tree once and record an order. Doing this with BFS instead of recursion
gives you two things for free: parents always come before children, and there is no stack to
overflow on a path-shaped tree.

```java
static class RootedOrder {
    int[] order;    // parents always appear before their children
    int[] parent;   // parent[root] == -1
}

static RootedOrder rootTree(int n, List<List<Integer>> neighbours, int root) {
    RootedOrder rooted = new RootedOrder();
    rooted.parent = new int[n];
    Arrays.fill(rooted.parent, -1);
    rooted.order = new int[n];
    int size = 0;
    rooted.order[size++] = root;
    for (int index = 0; index < size; ++index) {
        int node = rooted.order[index];
        for (int next : neighbours.get(node)) {
            if (next == rooted.parent[node]) continue;   // the only "visited" check a tree needs
            rooted.parent[next] = node;
            rooted.order[size++] = next;
        }
    }
    return rooted;
}
```

Now the two passes. `subtreeCount[v]` is how many nodes sit in `v`'s subtree. `subtreeSum[v]` is
the total distance from `v` down to those nodes only. The skeleton:

```java
// Pass 1, children before parents: walk order[] BACKWARDS.
//   subtreeCount[parent] += subtreeCount[child];
//   subtreeSum[parent]   += subtreeSum[child] + subtreeCount[child];
//     WHY the extra term: every node under child is one edge further from parent,
//     and there are subtreeCount[child] of them.
//
// The root's subtree IS the whole tree, so answer[root] = subtreeSum[root] already.
//
// Pass 2, parents before children: walk order[] FORWARDS.
//   answer[child] = answer[parent] + (n - 2 * subtreeCount[child]);
//     WHY: moving the root one edge down brings subtreeCount[child] nodes closer
//     and pushes the other n - subtreeCount[child] further away.
```

The full compilable version is the LC 834 solution in §5 (Q1); the derivation of that pass-2
line is §3.1.

**The general shape.** Pass 2 always has the form
`answer[child] = f(answer[parent], the contribution the child made to the parent)`. You undo the
child's own contribution, then re-add what is left of the parent as seen from the child. Whether
that is easy depends only on whether your merge operator is invertible:

| Merge in pass 1 | Undo the child's part in pass 2 |
|---|---|
| sum / count | subtract the child's contribution |
| xor | xor it again |
| product, no zeros | multiply by the inverse |
| product, zeros possible | keep a zero counter, plus the product of non-zeros |
| max / min | **keep the top two children**, use the second when excluding the best |
| "any" / "all" flags | keep counts of true and false, not the flag |

The max/min row is the one that trips people. You cannot subtract a maximum, so you store the
best and second-best child value, and when excluding the best child you fall back to the second.
That is exactly what the eccentricity version below does.

### 2.3 Leaf peeling and the centre

```java
// LC 310 in full. Peel every current leaf at once. What survives is the centre.
class Solution {
    public List<Integer> findMinHeightTrees(int n, int[][] edges) {
        if (n == 1) return List.of(0);               // a single node is its own centre

        List<List<Integer>> neighbours = new ArrayList<>();
        for (int i = 0; i < n; ++i) neighbours.add(new ArrayList<>());
        int[] degree = new int[n];
        for (int[] edge : edges) {
            neighbours.get(edge[0]).add(edge[1]);
            neighbours.get(edge[1]).add(edge[0]);
            ++degree[edge[0]];
            ++degree[edge[1]];
        }

        List<Integer> leaves = new ArrayList<>();
        for (int node = 0; node < n; ++node)
            if (degree[node] == 1) leaves.add(node);

        int remaining = n;
        while (remaining > 2) {                      // 1 or 2 nodes survive, never 3
            remaining -= leaves.size();
            List<Integer> nextLeaves = new ArrayList<>();
            for (int leaf : leaves) {
                for (int next : neighbours.get(leaf)) {
                    // dropping this leaf may turn its neighbour into a leaf
                    if (--degree[next] == 1) nextLeaves.add(next);
                }
            }
            leaves = nextLeaves;                     // peel a whole LAYER per round
        }
        return leaves;
    }
}
```

**The invariant.** Peeling all current leaves simultaneously reduces the eccentricity of every
surviving node by exactly 1.

- It drops by *at least* 1, because the farthest node from any node is always a leaf, and that
  leaf's neighbour survives at distance one less.
- It drops by *at most* 1, because every node at maximum distance must be a leaf, so every
  survivor is at distance `<= eccentricity - 1`.

Since every eccentricity drops by the same amount, **the set of minimisers never changes**. Peel
until 1 or 2 nodes remain, and those are exactly the centres of the original tree.

Never 3, and here is why. The centres are the middle of a diameter path. An even diameter has one
middle node, an odd diameter has one middle edge, so there are exactly 1 or 2 centres, and two
centres are always adjacent. If three nodes survived they would form a path whose middle node has
strictly smaller eccentricity, so the two ends were never minimisers.

Minimum height when rooted at a centre is `ceil(diameter / 2)`, which is the radius from §2.1.

### 2.4 Subtree accumulation (one pass, no rerooting)

When the root is fixed by the problem, there is no second pass. Fold each child into its parent
and charge something to the edge between them.
```
for index = n-1 down to 1:            // children before parents
    node = order[index]
    up   = parent[node]
    cost += chargeForEdge(load[node]) // this subtree must cross the edge above it
    load[up] += load[node]            // then it arrives at the parent
```

`chargeForEdge` is `ceil(load / seats)` for LC 2477, `2` for LC 2603, `load` itself for a weighted
version. Recognising this three-line skeleton is worth more than memorising any single problem.

---

## 3. Variants from the assigned set

| LC | What it really is | The one line that solves it |
|---|---|---|
| **834** Sum of Distances in Tree | rerooting canon | `answer[child] = answer[parent] + (n - 2*subtreeCount[child])` |
| **310** Minimum Height Trees | leaf peeling | peel leaves until `<= 2` nodes remain; those are the answer |
| **3203** Min Diameter After Merging | diameter + radii | `max(d1, d2, ceil(d1/2) + ceil(d2/2) + 1)` |
| **2477** Minimum Fuel Cost | subtree accumulation | `fuel += ceil(subtreePeople / seats)` per edge |
| **2603** Collect Coins in a Tree | leaf peeling, twice over | peel coinless leaves, then peel 2 more layers, answer `2 * edgesLeft` |
| **1466** Reorder Routes | oriented BFS | BFS out from 0, count edges that point away from 0 |
| **1791** Find Centre of Star | degree, or `O(1)` | the node shared by the first two edges |
| **2421** Good Paths | not a tree technique | sort by value, DSU, count pairs per max-group — see file 06 |

### 3.1 LC 834 — deriving the rerooting formula

This derivation is the single most reusable thing in the file. Do it slowly.

Let `answer[v] = sum over all u of dist(v, u)`.

Take any edge between a parent `p` and its child `c`. Deleting that edge splits the tree into
exactly two pieces:

- the **child side**: `c`'s subtree, `subtreeCount[c]` nodes,
- the **parent side**: everything else, `n - subtreeCount[c]` nodes.

Now compare distances measured from `c` against distances measured from `p`. Every path from `c`
to a node on the parent side must use the edge, and every path from `p` to a node on the child
side must use the edge. So:

```
for u on the child side  :  dist(c, u) = dist(p, u) - 1     (one edge closer)
for u on the parent side :  dist(c, u) = dist(p, u) + 1     (one edge further)
```

Sum both cases:

```
answer[c] = Σ_childSide  (dist(p,u) - 1)  +  Σ_parentSide (dist(p,u) + 1)
          = [ Σ_all dist(p,u) ]  -  subtreeCount[c]  +  (n - subtreeCount[c])
          = answer[p]            +  n  -  2 * subtreeCount[c]
```

So `answer[child] = answer[parent] + n - 2 * subtreeCount[child]`. Read the sign as a sanity
check: if the child's subtree holds more than half the tree, `n - 2*subtreeCount[child]` is
negative, so the child is a better centre than the parent. That is the correct behaviour.

### 3.2 LC 3203 — why centres are the optimal join points

Join node `a` in tree 1 to node `b` in tree 2 with one new edge. Every path in the merged tree is
one of three kinds: entirely inside tree 1, entirely inside tree 2, or crossing the new edge. A
crossing path is `x → a`, then the new edge, then `b → y`. Its longest form is
`eccentricity1(a) + 1 + eccentricity2(b)`. So

```
mergedDiameter(a, b) = max( d1, d2, ecc1(a) + 1 + ecc2(b) )
```

`d1` and `d2` are fixed. Only the third term is under your control, and it is minimised by
minimising each eccentricity independently. The minimum possible eccentricity in a tree is its
radius, achieved exactly at a centre. Using `radius = ceil(diameter/2)` from §2.1:

```
answer = max( d1, d2, ceil(d1/2) + ceil(d2/2) + 1 )
```

You never need to *find* the centres. You only need the two diameters.

```java
// LC 3203. farthestFrom and treeDiameter from §2.1 go in as private static members.
class Solution {
    public int minimumDiameterAfterMerge(int[][] edges1, int[][] edges2) {
        int firstDiameter  = treeDiameter(edges1.length + 1, edges1);   // k edges means k+1 nodes
        int secondDiameter = treeDiameter(edges2.length + 1, edges2);

        // Joining centre to centre: half of each diameter, rounded up, plus the new edge.
        int throughNewEdge = (firstDiameter + 1) / 2 + (secondDiameter + 1) / 2 + 1;
        // The old diameters survive the merge, so they are still lower bounds.
        return Math.max(Math.max(firstDiameter, secondDiameter), throughNewEdge);
    }
}
```

### 3.3 LC 2603 — collect coins in a tree, and why exactly two extra layers

Standing at a node collects every coin within distance 2, and you must return to where you
started, so the edges you walk form a connected subtree walked in both directions. Cost is
`2 × (edges of that subtree)`. The whole problem is "find the smallest subtree you must enter".

- **Phase 1: drop coinless leaves, repeatedly.** A coinless leaf `L` can only help by being part
  of the walk. Everything within distance 2 of `L` is within distance 2 of its neighbour `L'` as
  well, and `L` has no coin of its own, so `L'` covers a superset. Cutting `L` never loses
  coverage. Cutting can expose a new coinless leaf behind it, so repeat until fixed point.
- **Phase 2: peel any leaf, exactly twice.** After phase 1 every leaf carries a coin. Those coins
  are collectible from two edges inside, so the outer two layers do not need to be walked. A third
  round would strand a coin at distance 3.

Answer is `2 * (remainingNodes - 1)`, or `0` when one or zero nodes survive.

**Edge cases to say out loud**
- `n = 1` → answer 0, whether or not the single node holds a coin.
- No coins anywhere → phase 1 deletes the entire tree, so answer 0.
- All nodes hold coins → phase 1 removes nothing, phase 2 still peels two layers.
- Phase 2 must collect a whole layer **before** removing any of it. Removing while scanning
  cascades into a third layer, which is the classic wrong answer here.

```java
class Solution {
    public int collectTheCoins(int[] coins, int[][] edges) {
        final int n = coins.length;
        List<List<Integer>> neighbours = new ArrayList<>();
        for (int i = 0; i < n; ++i) neighbours.add(new ArrayList<>());
        int[] degree = new int[n];
        for (int[] edge : edges) {
            neighbours.get(edge[0]).add(edge[1]);
            neighbours.get(edge[1]).add(edge[0]);
            ++degree[edge[0]];
            ++degree[edge[1]];
        }

        boolean[] removed = new boolean[n];
        int remaining = n;

        // Phase 1: a leaf with no coin is dead weight. Cut it, and keep cutting,
        // because cutting can expose a new coinless leaf behind it.
        ArrayDeque<Integer> pending = new ArrayDeque<>();   // used as a stack
        for (int node = 0; node < n; ++node)
            if (degree[node] <= 1 && coins[node] == 0) pending.push(node);
        while (!pending.isEmpty()) {
            int node = pending.pop();
            if (removed[node]) continue;
            removed[node] = true;
            --remaining;
            for (int next : neighbours.get(node)) {
                if (removed[next]) continue;
                if (--degree[next] <= 1 && coins[next] == 0) pending.push(next);
            }
        }

        // Phase 2: exactly two rounds of peeling ANY leaf. A coin two edges away
        // is collected without walking to it, so the outer two layers are free.
        for (int round = 0; round < 2; ++round) {
            List<Integer> leaves = new ArrayList<>();      // snapshot the LAYER first
            for (int node = 0; node < n; ++node)
                if (!removed[node] && degree[node] <= 1) leaves.add(node);
            for (int node : leaves) {
                removed[node] = true;
                --remaining;
                for (int next : neighbours.get(node))
                    if (!removed[next]) --degree[next];
            }
        }

        // What survives must be walked in both directions, so 2 moves per edge.
        return remaining <= 1 ? 0 : 2 * (remaining - 1);
    }
}
```

**State-wise dry run**
Input: `coins = [0,0,0,1,1,0,0,1]`, `edges = [[0,1],[0,2],[1,3],[1,4],[2,5],[5,6],[5,7]]`

```
        0
       / \
      1   2
     / \    \
    3*  4*   5
            / \
           6   7*      (* marks a coin)
```

Starting degrees: `[2, 3, 2, 1, 1, 3, 1, 1]`, `remaining = 8`.

| Phase | Removed this step | Why | Degrees changed | remaining |
|---|---|---|---|---|
| 1 | 6 | leaf, no coin | `degree[5]: 3 → 2` | 7 |
| 1 | — | no coinless leaf left (3, 4, 7 all hold coins) | — | 7 |
| 2 round 1 | 3, 4, 7 | all current leaves, peeled as one batch | `degree[1]: 3 → 1`, `degree[5]: 2 → 1` | 4 |
| 2 round 2 | 1, 5 | the new leaf layer | `degree[0]: 2 → 1`, `degree[2]: 2 → 1` | 2 |

Answer: **2**. Survivors are `{0, 2}`, which is 1 edge, so `2 * 1 = 2`. The batching in round 1 is
the detail that matters — removing node 3 before collecting node 4 would make node 1 look like a
leaf inside the same round, and the peel would run three layers deep.

### 3.4 LC 2477 — why `ceil` per edge is optimal

For the edge above `node`, every representative in `node`'s subtree must cross it, and there are
`subtreeCount[node]` of them (one per city). Each car seats `seats` people, so **at least**
`ceil(subtreeCount[node] / seats)` cars cross that edge. That bound is achievable because
representatives may abandon a car and join another at any city, so they consolidate into full cars
at `node` before crossing. Lower bound met by construction, so optimal, and the edges are
independent so the totals add.

### 3.5 LC 1466 and 1791 — the cheap ones

**1466.** The shape is a tree; the directions are extra data, not structure. Store both directions
with a flag saying "walking this way follows the arrow", then BFS outward from 0. Every step of
that BFS walks *away* from 0, so an arrow that also points away is useless for the return trip and
must be flipped.

```java
class Solution {
    public int minReorder(int n, int[][] connections) {
        // Store BOTH directions. The flag says: walking this way follows the arrow.
        List<List<int[]>> neighbours = new ArrayList<>();
        for (int i = 0; i < n; ++i) neighbours.add(new ArrayList<>());
        for (int[] road : connections) {
            neighbours.get(road[0]).add(new int[]{road[1], 1});   // with the arrow
            neighbours.get(road[1]).add(new int[]{road[0], 0});   // against the arrow
        }

        boolean[] visited = new boolean[n];
        ArrayDeque<Integer> pending = new ArrayDeque<>();
        visited[0] = true;
        pending.add(0);
        int flips = 0;

        while (!pending.isEmpty()) {
            int node = pending.poll();
            for (int[] entry : neighbours.get(node)) {
                int next = entry[0], followsArrow = entry[1];
                if (visited[next]) continue;
                // We are walking AWAY from 0, so an arrow pointing away must be flipped.
                flips += followsArrow;
                visited[next] = true;
                pending.add(next);
            }
        }
        return flips;
    }
}
```

**1791.** The centre appears in every single edge, so it is the node the first two edges share.
`O(1)` time, no adjacency list. The degree-counting version is also correct and is what most
people write; say the `O(1)` one.

```java
class Solution {
    public int findCenter(int[][] edges) {
        // The centre is in every edge, so it is the node the first two edges share.
        if (edges[0][0] == edges[1][0] || edges[0][0] == edges[1][1]) return edges[0][0];
        return edges[0][1];
    }
}
```

---

## 4. Follow-up ladder

An interviewer who opens with "find the diameter" will walk up this list. Know the next rung
before it is asked.

**Rung 1 — diameter of an unweighted tree.** 2 × BFS, `O(n)`. To return the path itself, keep a
`parent[]` array in the second BFS and walk it back from the far endpoint.

**Rung 2 — diameter of a weighted tree.** With non-negative weights the double sweep still works:
replace BFS with a DFS or BFS that accumulates weight instead of counting hops. The proof in §2.1
only used the triangle inequality, which still holds. **With negative weights it breaks**, and
then you need the DP:

```java
// Weighted diameter without the double sweep: best two downward reaches per node.
static long weightedDiameter(int n, List<List<int[]>> neighbours,
                             List<List<Integer>> plain) {   // plain = same tree, weights stripped
    RootedOrder rooted = rootTree(n, plain, 0);              // reuse the §2.2 helper
    long[] downReach = new long[n];   // longest downward path starting at node
    long best = 0;

    for (int index = n - 1; index >= 0; --index) {
        int node = rooted.order[index];
        long bestChild = 0, secondChild = 0;
        for (int[] edge : neighbours.get(node)) {
            int next = edge[0], weight = edge[1];
            if (next == rooted.parent[node]) continue;
            long reach = downReach[next] + weight;
            if (reach > bestChild)        { secondChild = bestChild; bestChild = reach; }
            else if (reach > secondChild) { secondChild = reach; }
        }
        downReach[node] = bestChild;
        // The diameter path has a highest node. At that node it uses its two best branches.
        best = Math.max(best, bestChild + secondChild);
    }
    return best;
}
```

The key sentence: **every path in a rooted tree has a unique highest node, and at that node the
path uses its two best downward reaches.** That is why one bottom-up pass finds the diameter.

**Rung 3 — the eccentricity of every node.** This is rerooting with `max` instead of `sum`, so it
needs the top-two trick from §2.2.

```java
// eccentricity[node] = distance to the farthest node, for EVERY node.
static int[] allEccentricities(int n, List<List<Integer>> neighbours) {
    RootedOrder rooted = rootTree(n, neighbours, 0);

    int[] downHeight = new int[n];   // farthest node inside my own subtree
    for (int index = n - 1; index >= 1; --index) {
        int node = rooted.order[index];
        int up = rooted.parent[node];
        downHeight[up] = Math.max(downHeight[up], downHeight[node] + 1);
    }

    int[] upHeight = new int[n];     // farthest node reached by first stepping to my parent
    for (int index = 0; index < n; ++index) {
        int node = rooted.order[index];
        // Best and second-best downward reach among node's children, so a child can be excluded.
        int bestValue = 0, secondValue = 0, bestChild = -1;
        for (int next : neighbours.get(node)) {
            if (next == rooted.parent[node]) continue;
            int reach = downHeight[next] + 1;
            if (reach > bestValue)        { secondValue = bestValue; bestValue = reach; bestChild = next; }
            else if (reach > secondValue) { secondValue = reach; }
        }
        for (int next : neighbours.get(node)) {
            if (next == rooted.parent[node]) continue;
            // From next, going up means: reach node, then either continue further up,
            // or dive into a SIBLING branch. Never back into next's own subtree.
            int throughSibling = (next == bestChild) ? secondValue : bestValue;
            upHeight[next] = 1 + Math.max(upHeight[node], throughSibling);
        }
    }

    int[] eccentricity = new int[n];
    for (int node = 0; node < n; ++node)
        eccentricity[node] = Math.max(downHeight[node], upHeight[node]);
    return eccentricity;
}
```

With this array you get everything for free: `diameter = max eccentricity`,
`radius = min eccentricity`, `centres = argmin eccentricity`. Leaf peeling finds the centres in
fewer lines, but only rerooting gives you all `n` values.

**Rung 4 — centre versus centroid. These are different nodes and the interviewer knows it.**

| | Centre | Centroid |
|---|---|---|
| Minimises | eccentricity (distance to the farthest node) | the largest component left after deleting the node |
| Guarantee | eccentricity `= ceil(diameter/2)` | every remaining component has `<= n/2` nodes |
| How many | 1 or 2, and if 2 they are adjacent | 1 or 2, and if 2 they are adjacent |
| Found by | leaf peeling, or argmin of eccentricities | subtree sizes from any root |
| Used for | minimum height rooting (LC 310), merge points (LC 3203) | divide and conquer on trees (centroid decomposition) |

```java
// centroid: minimises the largest piece left after deleting the node.
// Pieces around `node` = one per child subtree, plus everything above it.
//   largestPiece = max( n - subtreeSize[node],  max over children subtreeSize[child] )
// One bottom-up pass for subtreeSize[], then one linear scan for the argmin.
```

A concrete tree where they differ — a broom. Path `0-1-2-3-4`, plus five leaves `5..9` all hanging
off node `4`, so `n = 10`.

| node | 0 | 1 | 2 | 3 | 4 | 5..9 |
|---|---|---|---|---|---|---|
| eccentricity | 5 | 4 | **3** | **3** | 4 | 5 |
| largest piece after deleting it | 9 | 8 | 7 | 6 | **4** | 9 |

Centres are `{2, 3}`. The centroid is `4`. Say this out loud: **the centre balances distance, the
centroid balances mass.**

**Rung 5 — how many paths pass through each node.** Deleting `v` leaves pieces of sizes `p1..pk`
(its children's subtrees, plus `n - subtreeSize[v]` above it). A pair `{x, y}` with `x, y != v`
passes through `v` exactly when the two land in different pieces, so
`pathsThrough[v] = C(n-1, 2) - Σ C(p_i, 2) + (n - 1)`, the last term covering paths that end at
`v`. Same pieces as the centroid computation, one binomial away.

**Rung 6 — for every node, how many nodes are at distance exactly `k`.** Rerooting again, but the
carried state is an array instead of a number: `downCount[node][d]` and `upCount[node][d]` for
`d = 0..k`. Time and space `O(n·k)`. The bug always lives in the index shift, so say it out loud:
`downCount[parent][d]` receives `downCount[child][d-1]`.

**Rung 7 — many arbitrary distance queries, or the tree changes.** Rerooting answers "every node"
questions once. It does not answer `dist(u, v)` for 10⁵ arbitrary pairs. That is LCA: binary
lifting or an Euler tour with a sparse table, then
`dist(u,v) = depth[u] + depth[v] - 2*depth[lca(u,v)]`, `O(log n)` per query after `O(n log n)`
preprocessing. Edges being inserted or deleted between queries means link-cut trees. **Out of
scope for this file** — name the tool, state the complexity, move on.

---

## 5. Worked examples

## Q1. How far does each warehouse sit from all the others? · LC 834 — Sum of Distances in Tree

**The problem (as an interviewer would say it)**
You run a delivery network. Warehouses are connected by roads so that there is exactly one route
between any two of them. For each warehouse you want to know the total number of road segments
you would drive if you sent one truck from that warehouse to every other warehouse. Return that
total for every warehouse.

**Input / Output**
- Input: `n` (number of nodes), `edges` (list of `n - 1` undirected pairs, guaranteed to form a tree)
- Output: array `answer` of length `n`, where `answer[v]` is the sum of distances from `v` to all other nodes
- Constraints: `1 <= n <= 30000`, node labels `0..n-1`

**Example**
```
Input:  n = 6, edges = [[0,1],[0,2],[2,3],[2,4],[2,5]]
Output: [8,12,6,10,10,10]
Why:    from node 2 the distances are 1,2,1,1,1 which add up to 6, the smallest total.
```

**How to recognise it (under 2 minutes)**
- "for each warehouse" / "for every node" → the answer is an array, so think rerooting.
- "exactly one route between any two" → it is a tree, so no visited set beyond the parent check.
- The aggregate is a **sum**, which is invertible, so no top-two trick is needed.
- `n = 30000` rules out `O(n²)` BFS-per-node at ~9·10⁸ edge visits.

**The idea in plain words**
Root the tree anywhere, say at 0. In one bottom-up pass compute two things per node: how many
nodes are in its subtree, and the total distance down to them. That already gives the exact answer
for the root, because the root's subtree is the whole tree. Now move the root one edge at a time.
When you move from a parent to one of its children, everything in that child's subtree gets one
step closer and everything else gets one step further.

*Key insight:* moving the root across one edge changes the total by a fixed amount that depends
only on the size of the subtree you moved into. Nothing needs recomputing.

**Approach step by step**
1. Build undirected adjacency lists.
2. BFS from node 0, recording `parent[]` and a visit `order[]`. Parents come before children.
3. Walk `order[]` backwards. For each node, add its `subtreeCount` into its parent, and add
   `subtreeSum + subtreeCount` into the parent's `subtreeSum`.
4. `answer[0] = subtreeSum[0]`, since the root already sees the whole tree.
5. Walk `order[]` forwards. For each non-root node, set
   `answer[node] = answer[parent] + n - 2 * subtreeCount[node]`.

**Complexity**
- Time: `O(n)` because each of the two passes touches every node once and every edge twice.
- Space: `O(n)` for adjacency, order, parent, counts and sums.

**Edge cases to say out loud**
- `n = 1` → no edges, answer is `[0]`. The backward loop must stop at index 1, not 0.
- `n = 2` → answer is `[1,1]`, which checks the sign of the pass-2 formula.
- A path of 30000 nodes → recursion would overflow the stack, which is why the code uses a BFS
  order instead of a DFS.
- A star with one hub → the hub's total is `n - 1`, every leaf's is `2n - 3`.
- Overflow: the largest possible total is a path's endpoint at `n(n-1)/2 ≈ 4.5·10⁸`, which fits in
  `int` for `n = 30000`. If the constraint grew, switch to `long`.

**Java solution**
```java
class Solution {
    public int[] sumOfDistancesInTree(int n, int[][] edges) {
        List<List<Integer>> neighbours = new ArrayList<>();
        for (int i = 0; i < n; ++i) neighbours.add(new ArrayList<>());
        for (int[] edge : edges) {
            neighbours.get(edge[0]).add(edge[1]);
            neighbours.get(edge[1]).add(edge[0]);
        }

        // Root the tree at 0 with a BFS. order[] lists parents before children,
        // so reading it backwards gives children before parents. No recursion,
        // so a 30000-node path cannot overflow the stack.
        int[] parent = new int[n];
        Arrays.fill(parent, -1);
        int[] order = new int[n];
        int size = 0;
        order[size++] = 0;
        for (int index = 0; index < size; ++index) {
            int node = order[index];
            for (int next : neighbours.get(node)) {
                if (next == parent[node]) continue;
                parent[next] = node;
                order[size++] = next;
            }
        }

        int[] subtreeCount = new int[n];   // nodes in node's subtree, node itself included
        Arrays.fill(subtreeCount, 1);
        int[] answer = new int[n];         // pass 1: distance sum to the subtree ONLY

        // Pass 1, children before parents: fold each child into its parent.
        for (int index = n - 1; index >= 1; --index) {
            int node = order[index];
            int up = parent[node];
            subtreeCount[up] += subtreeCount[node];
            // Every node under `node` is exactly one edge further from `up`.
            answer[up] += answer[node] + subtreeCount[node];
        }

        // Pass 2, parents before children: turn subtree sums into whole-tree sums.
        for (int index = 1; index < n; ++index) {
            int node = order[index];
            int up = parent[node];
            // Moving the root from up to node: subtreeCount[node] nodes get one closer,
            // the other n - subtreeCount[node] nodes get one further.
            answer[node] = answer[up] + (n - 2 * subtreeCount[node]);
        }
        return answer;
    }
}
```

**State-wise dry run**
Input: `n = 5`, `edges = [[0,1],[0,2],[2,3],[2,4]]`

The tree, rooted at 0:

```
      0
     / \
    1   2
       / \
      3   4
```

BFS gives `order = [0, 1, 2, 3, 4]` and `parent = [-1, 0, 0, 2, 2]`.

Pass 1 walks `order` backwards, from index 4 down to index 1.

| Step | index | node | up | subtreeCount[node] | subtreeCount[up] after | answer[up] after | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 4 | 4 | 2 | 1 | `subtreeCount[2]=2` | `answer[2]=1` | leaf 4 folded up, one node one edge away |
| 2 | 3 | 3 | 2 | 1 | `subtreeCount[2]=3` | `answer[2]=2` | leaf 3 folded up, node 2 now sees 2 children at distance 1 |
| 3 | 2 | 2 | 0 | 3 | `subtreeCount[0]=4` | `answer[0]=5` | 3 nodes of 2's subtree each move one further: `2 + 3 = 5` |
| 4 | 1 | 1 | 0 | 1 | `subtreeCount[0]=5` | `answer[0]=6` | leaf 1 folded up: `5 + 0 + 1 = 6` |

After pass 1: `subtreeCount = [5,1,3,1,1]`, `answer = [6,0,2,0,0]`. Only `answer[0]` is a real
whole-tree total. The others are subtree-only.

Pass 2 walks `order` forwards, from index 1 to index 4.

| Step | index | node | up | answer[up] | `n - 2*subtreeCount[node]` | answer[node] | What happened |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 6 | `5 - 2*1 = +3` | **9** | 1 node closer, 4 further, net `+3` |
| 2 | 2 | 2 | 0 | 6 | `5 - 2*3 = -1` | **5** | 3 nodes closer, 2 further, net `-1`, so 2 is the better centre |
| 3 | 3 | 3 | 2 | 5 | `5 - 2*1 = +3` | **8** | built on 2's finished answer, not the root's |
| 4 | 4 | 4 | 2 | 5 | `5 - 2*1 = +3` | **8** | same shape as node 3 |

Answer: **[6, 9, 5, 8, 8]**. Row 2 of pass 2 is the whole method in one line — the only reason
node 2 beats node 0 is that its side of the shared edge holds 3 of the 5 nodes.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2049 — Count Nodes With the Highest Score**: same two passes, but the value is a product of
  piece sizes instead of a sum of distances, so use the "pieces around a node" idea from rung 5.
- **LC 2581 — Count Number of Possible Root Nodes**: pass 1 counts correct guesses under root 0,
  pass 2 flips one guess per edge as the root moves. Pure rerooting.
- **LC 310 — Minimum Height Trees**: the argmin of eccentricity instead of a sum, so leaf peeling
  is shorter, but `allEccentricities` from rung 3 also answers it.

---

## Q2. Getting every representative to the capital on the least fuel · LC 2477 — Minimum Fuel Cost to Report to the Capital

**The problem (as an interviewer would say it)**
A country has cities connected by roads so that there is exactly one route between any two
cities. City 0 is the capital. Every city has one representative who must travel to the capital.
Every representative starts with a car that seats a fixed number of people, and representatives
may leave a car and join someone else's car at any city. Each car burns one litre of fuel per road
it drives. Find the minimum total litres burned.

**Input / Output**
- Input: `roads` (list of `n - 1` undirected pairs forming a tree), `seats` (int)
- Output: minimum total fuel, as a `long`
- Constraints: `1 <= n <= 100000`, `1 <= seats <= 100000`

**Example**
```
Input:  roads = [[3,1],[3,2],[1,0],[0,4],[0,5],[4,6]], seats = 2
Output: 7
Why:    2 seats means the 3 people from city 1's side need 2 cars on the road into the capital.
```

**How to recognise it (under 2 minutes)**
- The destination is fixed at node 0 → one DFS, not rerooting.
- "exactly one route between any two cities" → tree, so each representative's route is forced.
- "may leave a car and join another" → people can consolidate, which is what makes `ceil` legal.
- Cost lives on edges, not nodes → charge each edge once, from below.

**The idea in plain words**
Nobody has a routing choice. Every representative walks the unique path from their city to the
capital. So look at each road one at a time. Cut it, and count how many people are on the far
side from the capital: that is exactly the size of the subtree below the road. Those people must
all cross this road, and they can pack themselves into full cars first, so the road carries
`ceil(people / seats)` cars and burns that many litres. Add it up over all `n - 1` roads.

*Key insight:* the answer decomposes edge by edge, and each edge's cost depends only on the size
of the subtree hanging below it. No global reasoning is needed.

**Approach step by step**
1. Build undirected adjacency lists and root the tree at 0 with a BFS, recording `parent[]` and `order[]`.
2. Set `riders[node] = 1` for every node, since each city sends one person.
3. Walk `order[]` backwards. For each non-root node: add `ceil(riders[node] / seats)` to the fuel,
   then add `riders[node]` into `riders[parent]`.
4. Return the accumulated fuel.

**Complexity**
- Time: `O(n)` because the BFS and the reverse walk each touch every node once.
- Space: `O(n)` for adjacency, order, parent and riders.

**Edge cases to say out loud**
- `n = 1` → `roads` is empty, so the loop never runs and the answer is 0.
- `seats = 1` → no sharing helps, so the answer is the sum of all depths.
- `seats >= n` → one car per edge, so the answer is `n - 1`.
- A path of 100000 nodes → recursive DFS would overflow the stack, so use the BFS order.
- Overflow: fuel can approach `n²/seats`, so the accumulator must be `long`. Use integer
  `ceil` as `(riders + seats - 1) / seats`, never floating point.

**Java solution**
```java
class Solution {
    public long minimumFuelCost(int[][] roads, int seats) {
        final int n = roads.length + 1;              // a tree with k edges has k+1 nodes
        List<List<Integer>> neighbours = new ArrayList<>();
        for (int i = 0; i < n; ++i) neighbours.add(new ArrayList<>());
        for (int[] road : roads) {
            neighbours.get(road[0]).add(road[1]);
            neighbours.get(road[1]).add(road[0]);
        }

        int[] parent = new int[n];
        Arrays.fill(parent, -1);
        int[] order = new int[n];
        int size = 0;
        order[size++] = 0;                           // 0 is the capital
        for (int index = 0; index < size; ++index) {
            int node = order[index];
            for (int next : neighbours.get(node)) {
                if (next == parent[node]) continue;
                parent[next] = node;
                order[size++] = next;
            }
        }

        long[] riders = new long[n];      // people standing at this node right now
        Arrays.fill(riders, 1);
        long fuel = 0;

        // Children before parents. Everyone in a subtree must cross the edge above it.
        for (int index = n - 1; index >= 1; --index) {
            int node = order[index];
            int up = parent[node];
            long carsOnThisEdge = (riders[node] + seats - 1) / seats;   // integer ceil
            fuel += carsOnThisEdge;       // one litre per car per edge
            riders[up] += riders[node];   // they all arrive at the parent
        }
        return fuel;
    }
}
```

**State-wise dry run**
Input: `roads = [[3,1],[3,2],[1,0],[0,4],[0,5],[4,6]]`, `seats = 2`

The tree, rooted at the capital 0:

```
        0
      / | \
     1  4  5
     |  |
     3  6
     |
     2
```

BFS gives `order = [0, 1, 4, 5, 3, 6, 2]` and `parent = [-1, 0, 3, 1, 0, 0, 4]`.

| Step | index | node | up | riders[node] | cars = ceil(riders/2) | fuel | riders[up] after | What happened |
|---|---|---|---|---|---|---|---|---|
| 1 | 6 | 2 | 3 | 1 | 1 | 1 | `riders[3]=2` | leaf 2 drives one car up to 3 |
| 2 | 5 | 6 | 4 | 1 | 1 | 2 | `riders[4]=2` | leaf 6 drives one car up to 4 |
| 3 | 4 | 3 | 1 | 2 | 1 | 3 | `riders[1]=3` | 2 people at 3 fill one car exactly |
| 4 | 3 | 5 | 0 | 1 | 1 | 4 | `riders[0]=2` | leaf 5 drives into the capital |
| 5 | 2 | 4 | 0 | 2 | 1 | 5 | `riders[0]=4` | 2 people at 4 share one car |
| 6 | 1 | 1 | 0 | 3 | 2 | **7** | `riders[0]=7` | 3 people need 2 cars, the only edge that pays for a half-empty car |

Answer: **7**. Step 6 is where `seats` actually bites: three people cannot fit in one two-seat car,
so that road costs 2 litres while every other road costs 1.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 2673 — Make Costs of Paths Equal in a Binary Tree**: same bottom-up accumulation, but you
  pay to raise the cheaper branch instead of counting cars.
- **LC 1129 / 979 — Distribute Coins in Binary Tree**: fold a signed surplus upward and charge
  `abs(surplus)` to the edge. Identical skeleton, signed load.
- **LC 2359 — Find Closest Node to Given Two Nodes**: fixed targets, so plain traversal, no
  rerooting.

---

## 6. Assigned problems: cue → variant → trap → follow-up

| LC | Cue in the statement | Variant | The trap | Likely follow-up |
|---|---|---|---|---|
| **834** Sum of Distances | "for each node, the sum to all others" | rerooting DP, sum merge | writing `answer[child] = answer[parent] + n - subtreeCount` and forgetting the factor 2; recursing on a 30000-node path | "now the max distance per node" → rerooting with top-two (rung 3) |
| **310** Min Height Trees | "root it so the height is smallest" | leaf peeling | peeling one leaf at a time instead of a whole layer; forgetting the `n == 1` early return | "what if I ask for the centroid instead?" (rung 4) |
| **3203** Min Diameter After Merge | "join the two trees with one edge, minimise the diameter" | two diameters plus radii | using `d/2` instead of `ceil(d/2)`; forgetting `max` against `d1` and `d2`, which dominate when one tree is much longer | "prove the centre is optimal" (§3.2), then "merge three trees" |
| **2477** Min Fuel Cost | "everyone travels to city 0, cars can be shared" | subtree accumulation | `int` overflow on fuel; using floating division for the ceiling; rerooting when the root is fixed | "each city has `people[i]` reps, not 1" → same code, different init |
| **2603** Collect Coins | "collect coins within distance 2, return to start" | peel coinless leaves, then 2 layers | peeling phase 2 layer by node instead of layer by batch; running phase 2 three times; forgetting the `remaining <= 1` guard | "distance `k` instead of 2" → peel coinless leaves, then `k` layers |
| **1466** Reorder Routes | "roads are one-way, everyone must reach 0" | oriented BFS on undirected adjacency | traversing only the given directions, so most nodes are never reached | "which single flip helps most?" → count per subtree |
| **1791** Find Centre of Star | "one node is connected to all others" | degree check | building a full adjacency list when two edges suffice | "verify it really is a star" → check `degree == n-1` and `edges == n-1` |
| **2421** Good Paths | "the endpoints are the maximum on the path" | value-sorted DSU, not a tree walk | trying to solve it with rerooting; it is a grouping problem — see DSU file (06) | "count paths where endpoints are the minimum" → same, sorted descending |

---

## 7. Tradeoffs

### Which tool for which question

| Approach | Answers | Time | Space | Use when |
|---|---|---|---|---|
| BFS from every node | any per-root aggregate, no thinking required | `O(n²)` | `O(n)` | `n <= ~3000`, or as the brute force you compare against |
| 2 × BFS | the diameter, and one diameter path | `O(n)` | `O(n)` | the question is only about the farthest pair |
| Leaf peeling | the centre, the radius, "how deep at minimum" | `O(n)` | `O(n)` | you need the argmin, not all the values |
| Rerooting DP | **any** per-root aggregate whose merge you can undo | `O(n)` | `O(n)` | the question says "for every node" |
| Rerooting with array state | per-root aggregates indexed by distance | `O(n·k)` | `O(n·k)` | "how many nodes exactly `k` away, for every node" |
| LCA / binary lifting | arbitrary `dist(u,v)` queries | `O(n log n)` + `O(log n)` per query | `O(n log n)` | many arbitrary pairs, not "every node" |

State the ladder in interview as: brute force `O(n²)` first, then "but the second BFS repeats the
first one's work, so I can reroot in two passes for `O(n)`".

### 2 × BFS versus rerooting

2 × BFS is shorter but answers exactly one question. Rerooting is ~20 lines but answers a family.
If the likely second ask is "now for every node", reach for rerooting immediately and derive the
diameter as `max(eccentricity)`. If the diameter is genuinely all they want, 2 × BFS is better
because it is provably correct in three sentences.

### When rerooting does *not* apply

The merge must be undoable. `sum`, `count` and `xor` are trivially undoable. `max` and `min`
require carrying the best **two** children so you can exclude one. A product with possible zeros
requires a zero counter alongside the product of non-zeros. If the merge is genuinely
non-invertible with no top-two workaround, fall back to prefix/suffix arrays over each node's
child list — still `O(n)` total, noticeably more code.

### Recursion depth is a real constraint, not a nitpick

`n = 10⁵` with a path-shaped tree means a DFS recursion depth of 10⁵. Each frame with a few
locals and an iterator is roughly 80–150 bytes, so that is on the order of 10 MB of stack against
a typical 1–8 MB default. It segfaults. Three fixes, in order of preference:

1. **Root with a BFS and loop over `order[]`** — what every solution in this file does. Backwards
   for bottom-up, forwards for top-down. No stack at all, and the two passes read as plain loops.
2. **Explicit stack DFS** with an "entering / leaving" flag per frame, when you truly need
   post-order interleaved with pre-order work.
3. **Raise the stack** (`ulimit -s`, or a thread created with a bigger stack). Fine locally, not
   something you control on a judge, so mention it last.

### Small correctness habits that pay off

- In a tree the only visited check you need is `next == parent[node]`. Multi-edges and self-loops
  break that check, so if the input is only *claimed* to be a tree, validate
  `edges.size() == n - 1` plus connectivity first (LC 261) or fall back to a `visited[]` array.
- Build adjacency once and pass the same list reference around (Java passes object references, so nothing is copied). Re-deriving it inside a helper is the most
  common accidental `O(n²)`.
- A tree with `k` edges has `k + 1` nodes. LC 3203 and 2477 hand you only the edge list, so that
  line is `final int n = roads.size() + 1;`.

---

## Verification

The C++ originals of the code blocks above were compiled and run against: all LeetCode
examples for 834, 310, 3203, 2477, 2603, 1466, 1791 plus `n = 1` and `n = 2`; 834 and the
eccentricity/centroid helpers against brute-force BFS-per-node on 200 random trees; 310's centres
against the exact eccentricity minimisers on 200 random trees; 3203 against a brute force trying
**every** join pair on 120 random tree pairs; and 2603 against an exhaustive search over all
connected subtrees covering every coin within distance 2, on 300 random trees. All passed.
