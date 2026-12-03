# 08 — Bipartiteness & Matching

Assigned: **785** Is Graph Bipartite · **886** Possible Bipartition · **1820** Maximum Number of
Accepted Invitations · **2493** Divide Nodes Into the Maximum Number of Groups

Two families live in this file. They look related and they are not the same tool.

- **Bipartiteness** asks a yes/no structural question: can the nodes be split into two sides so
  that every edge crosses? Answer with 2-coloring. O(V+E).
- **Matching** asks a maximization question: how many disjoint pairs can I form across two
  sides? Answer with augmenting paths. O(V·E) in the simple form.

The bridge: matching problems assume the graph is *already* bipartite with the two sides handed
to you (boys/girls, rows/cols, workers/tasks). Bipartiteness problems must *discover* the split.

---

## 1. Mini decision map

```
What is the question really asking?
│
├─ "split into two groups so that <conflict> never lands in the same group"
│      teams, enemies, dislikes, two rooms, two colors ................ BIPARTITE CHECK
│      → BFS/DFS 2-coloring over ALL components                 O(V+E)      LC 785, 886
│
├─ conflicts arrive as PAIRS you must build the graph from
│      "dislikes[i] = [a, b]", "cannot sit together" ................. BIPARTITE CHECK
│      → build adjacency FIRST, then color                      O(V+E)      LC 886
│
├─ "is there an ODD-length cycle?" / "can every cycle be even?" ....... BIPARTITE CHECK
│      → same 2-coloring; the theorem in §2.1 makes them identical
│
├─ "arrange into numbered groups, every edge must jump exactly one group"
│      layered / level / staircase arrangement ....................... BIPARTITE + BFS LAYERING
│      → per component: bipartite? then max layers over every root     LC 2493
│
└─ "maximum number of PAIRS / assignments / accepted invitations"
       two disjoint sides already given, each node used at most once ... MAXIMUM MATCHING
       → Kuhn's augmenting path                                 O(V·E)      LC 1820
       ├─ pairs carry WEIGHTS, maximize total ................... Hungarian O(n³) (name it)
       └─ "minimum rows+cols to cover all marks" ................ König: min cover = max matching
```

Fast discriminator: if the answer is **true/false** or **a count of groups**, it is coloring.
If the answer is **how many pairs**, it is matching. If the answer is **which pairs**, it is
matching plus the `girlPartner[]` array read back.

---

## 2. Core algorithms and invariants

### 2.1 The theorem you must be able to state

> **A graph is bipartite if and only if it contains no odd-length cycle.**

Both directions in one breath each.

**Bipartite ⇒ no odd cycle.** Put every node on side A or side B. Every edge crosses sides, so
walking one edge flips the side you are standing on. A cycle returns to its start, so it must
flip an even number of times. An odd cycle would flip an odd number of times and land on the
opposite side of where it started, which is a contradiction because that is the same node.

**No odd cycle ⇒ bipartite.** Take any node as root and run BFS. Give every node the color
`level % 2`. Take any edge `(u, v)`. BFS levels across an edge differ by at most 1, so either
the levels differ by exactly 1, and the edge crosses colors, which is fine; or the levels are
equal. Equal levels means the two tree paths from the root plus this edge form a cycle of
length `(level[u] − level[lca]) + (level[v] − level[lca]) + 1`, which is odd. No odd cycle
exists, so the equal-level case never happens, so every edge crosses. That is a bipartition.

Two things this proof hands you for free. First, the colors are just **BFS level parity**, which
is why the algorithm is a plain BFS. Second, when the check fails, the failing edge plus the two
BFS parent paths **is** the odd cycle — §4 turns that into code.

### 2.2 BFS 2-coloring — the clean version

```java
// LC 785. color[node] is -1 (unpainted), 0, or 1.
// Invariant: a node's color is written at the moment it is ENQUEUED, never later.
// So color[node] != -1 means exactly "already queued or already processed".
static boolean isBipartite(int[][] graph) {
    final int n = graph.length;
    int[] color = new int[n];
    Arrays.fill(color, -1);

    for (int start = 0; start < n; ++start) {
        if (color[start] != -1) continue;      // this component is already painted
        color[start] = 0;                      // seed color is arbitrary: the graph is symmetric
        ArrayDeque<Integer> bfsQueue = new ArrayDeque<>();
        bfsQueue.add(start);

        while (!bfsQueue.isEmpty()) {
            int node = bfsQueue.poll();
            for (int neighbour : graph[node]) {
                if (color[neighbour] == -1) {
                    color[neighbour] = color[node] ^ 1;   // opposite side, painted on ENQUEUE
                    bfsQueue.add(neighbour);
                } else if (color[neighbour] == color[node]) {
                    return false;                         // same-side edge => odd cycle
                }
            }
        }
    }
    return true;                               // every component painted with no conflict
}
```

Three invariants worth saying out loud:

- **Painted on enqueue.** `color[]` doubles as the visited array, so no node enters the queue
  twice and the queue holds at most V entries.
- **Seed color is free.** Flipping every color in a component gives another valid answer, so
  starting at 0 loses nothing.
- **The outer loop is not optional.** The graph can be disconnected and a later component can
  be the one that fails. See §5.1.

### 2.3 The `ArrayDeque<int[]>` shape, and the subtlety in it

The pair version carries the color alongside the node:

```java
// Works, but the color in the pair is a DUPLICATE of color[node].
ArrayDeque<int[]> bfsQueue = new ArrayDeque<>();
color[start] = 0;
bfsQueue.add(new int[]{start, 0});
while (!bfsQueue.isEmpty()) {
    int[] front = bfsQueue.poll();
    int node = front[0], nodeColor = front[1];
    for (int neighbour : graph[node]) {
        if (color[neighbour] == -1) {
            color[neighbour] = nodeColor ^ 1;             // must happen HERE
            bfsQueue.add(new int[]{neighbour, nodeColor ^ 1});
        } else if (color[neighbour] == nodeColor) {       // compares against the COPY
            return false;
        }
    }
}
```

This is correct, but only while `nodeColor == color[node]` holds at every pop. That equality is
not enforced by anything in the code. It holds because the color is written on the same line
that pushes. Two edits break it, and both are common:

**Break 1 — color at pop instead of at push.** This is the "cleaner looking" refactor:

```java
int[] front = bfsQueue.poll(); int node = front[0], nodeColor = front[1];
color[node] = nodeColor;                                  // painted at POP
for (int neighbour : graph[node]) {
    if (color[neighbour] == -1) bfsQueue.add(new int[]{neighbour, nodeColor ^ 1});
    else if (color[neighbour] == nodeColor) return false;
}
```

Now `color[]` no longer marks "queued", only "processed". A node with many neighbours gets
pushed once per neighbour before it is ever popped. Measured push counts on complete bipartite
graphs, clean version versus this one:

| graph | V | pushes, clean | pushes, colored-at-pop |
|---|---|---|---|
| K(4,4) | 8 | 8 | 17 |
| K(16,16) | 32 | 32 | 257 |
| K(64,64) | 128 | 128 | 4097 |

The queue is O(E), not O(V). On 200 000 random graphs it still returned the same answers as the
clean version, so this is not a wrong-answer bug — it is an invariant you can no longer state,
plus a quadratic memory blowup on dense input. LC 785 caps n at 100 and lets it pass. Do not
ship it.

**Break 2 — trust the pair and drop `color[]`.** Then nothing ever marks a node visited,
`color[neighbour] == -1` is always true, and a single edge `0—1` ping-pongs forever.

**The fix is to delete the duplicate.** Read `color[node]` and let the array be the one source
of truth, as in §2.2. The pair then carries no information, so there is nothing to drift.

Keep the pair only when the payload is genuinely extra state that `color[]` cannot hold — a BFS
level, a step count, a bitmask. For plain 2-coloring it is not.

### 2.4 DFS 2-coloring

Same theorem, recursive. Shorter to write, and it is the version to reach for when the
interviewer also wants the odd cycle printed, because the recursion stack *is* the path.

```java
// Returns false the moment a same-color edge is found inside this component.
static boolean paintComponent(int node, int nodeColor, int[][] graph, int[] color) {
    color[node] = nodeColor;
    for (int neighbour : graph[node]) {
        if (color[neighbour] == -1) {
            if (!paintComponent(neighbour, nodeColor ^ 1, graph, color)) return false;
        } else if (color[neighbour] == color[node]) {
            return false;                       // back edge to the same side => odd cycle
        }
    }
    return true;
}

static boolean isBipartiteDFS(int[][] graph) {
    final int n = graph.length;
    int[] color = new int[n];
    Arrays.fill(color, -1);
    for (int start = 0; start < n; ++start)     // every component, again
        if (color[start] == -1 && !paintComponent(start, 0, graph, color)) return false;
    return true;
}
```

Note the check is `color[neighbour] == color[node]`, not `== nodeColor`. They are equal here
because `color[node]` was just assigned `nodeColor`, but writing it against the array keeps the
same single-source-of-truth habit as the BFS version.

### 2.5 Kuhn's algorithm — maximum bipartite matching

Setup: left side and right side are given. An edge means "this pair is allowed". A **matching**
is a set of edges with no shared endpoint. Maximize its size.

The whole algorithm is one idea.

> **Augmenting path.** A path that starts at an unmatched left node, alternates
> unmatched-edge, matched-edge, unmatched-edge, ..., and ends at an unmatched right node.
> Flip every edge on it: matched becomes unmatched and unmatched becomes matched. The path has
> one more unmatched edge than matched edges, so the matching grows by exactly **one**, and
> every node on the path still has at most one partner.

The algorithm: for each left node in turn, hunt for one augmenting path with a DFS. If found,
the matching grows by one. If not found, that left node stays unmatched forever — and it is
safe to abandon it, because Berge's lemma says a matching is maximum exactly when no augmenting
path exists, and failing to find one now cannot be undone by later work.

```java
// LC 1820. boys x girls grid, grid[boy][girl] == 1 means the invitation is allowed.
class Solution {
    public int maximumInvitations(int[][] grid) {
        final int boys = grid.length;
        final int girls = grid[0].length;
        int[] girlPartner = new int[girls];          // girlPartner[g] = boy matched to g, or -1
        Arrays.fill(girlPartner, -1);
        int matchedPairs = 0;

        for (int boy = 0; boy < boys; ++boy) {
            boolean[] visitedGirl = new boolean[girls];   // RESET per boy: one hunt, one visited set
            if (findAugmentingPath(boy, grid, visitedGirl, girlPartner)) ++matchedPairs;
        }
        return matchedPairs;
    }

    // True if `boy` can be matched, possibly by pushing already-matched boys onto other girls.
    private boolean findAugmentingPath(int boy, int[][] grid,
                                       boolean[] visitedGirl, int[] girlPartner) {
        final int girls = grid[0].length;
        for (int girl = 0; girl < girls; ++girl) {
            if (grid[boy][girl] == 0 || visitedGirl[girl]) continue;
            visitedGirl[girl] = true;                // do not re-ask a girl inside one hunt

            // Either she is free, or her current partner can move somewhere else.
            if (girlPartner[girl] == -1 ||
                findAugmentingPath(girlPartner[girl], grid, visitedGirl, girlPartner)) {
                girlPartner[girl] = boy;             // this is the flip: girl now takes `boy`
                return true;
            }
        }
        return false;                                // no augmenting path from this boy
    }
}
```

- Time: O(V·E). One DFS per left node, each DFS touches every edge at most once because
  `visitedGirl` blocks repeats. For LC 1820 that is 200 · (200·200) = 8·10⁶.
- Space: O(girls) for `girlPartner` plus O(girls) for `visitedGirl` plus recursion depth ≤ boys.

Two details that break it if you get them wrong:

- **`visitedGirl` is per boy, not global.** It exists to stop one hunt from cycling. Hoisting it
  out of the loop makes every later boy fail immediately.
- **Do not reset `girlPartner` between boys.** It carries the matching forward. Resetting it
  turns the answer into `min(boys, 1)`.

Read the pairs back by scanning `girlPartner`: every index with a non-`-1` value is one matched
pair.

---

## 3. The four assigned problems

### 785 — Is Graph Bipartite · vanilla, with the multi-component trap

Adjacency list is handed to you directly, `graph[u]` lists u's neighbours, both directions
present. n ≤ 100. Use §2.2 unchanged.

The trap is the outer `for (start)` loop. A component that is perfectly bipartite says nothing
about the next one. Verified case: `graph = [[1],[0],[3,4],[2,4],[2,3]]` — nodes 0 and 1 form a
clean edge, nodes 2, 3, 4 form a triangle. Answer is `false`, and any version that returns after
painting the first component returns `true`.

### 886 — Possible Bipartition · build the graph first

You get `n` people numbered 1..n and a list `dislikes[i] = [a, b]`. There is no adjacency list.
The one extra step is building it, and the one extra bug is the 1-indexing.

```java
// n people, 1-indexed. dislikes are the EDGES. "can we split into two groups" == bipartite.
static boolean possibleBipartition(int n, int[][] dislikes) {
    List<List<Integer>> graph = new ArrayList<>();    // n+1 because people are 1..n
    for (int i = 0; i <= n; ++i) graph.add(new ArrayList<>());
    for (int[] pairOfPeople : dislikes) {
        int first = pairOfPeople[0], second = pairOfPeople[1];
        graph.get(first).add(second);
        graph.get(second).add(first);                 // dislike is mutual => undirected
    }

    int[] group = new int[n + 1];
    Arrays.fill(group, -1);
    for (int start = 1; start <= n; ++start) {        // 1..n, and every component
        if (group[start] != -1) continue;
        group[start] = 0;
        ArrayDeque<Integer> bfsQueue = new ArrayDeque<>();
        bfsQueue.add(start);
        while (!bfsQueue.isEmpty()) {
            int person = bfsQueue.poll();
            for (int enemy : graph.get(person)) {
                if (group[enemy] == -1) {
                    group[enemy] = group[person] ^ 1;
                    bfsQueue.add(enemy);
                } else if (group[enemy] == group[person]) {
                    return false;                     // two enemies forced into one group
                }
            }
        }
    }
    return true;
}
```

Say out loud: people with no dislikes at all are isolated nodes, each its own component, and
they never cause a failure. n ≤ 2000 with up to 10⁴ dislikes, so O(V+E) is far under budget.

### 1820 — Maximum Number of Accepted Invitations · maximum matching

The grid *is* the bipartite graph: boys on the left, girls on the right, `grid[boy][girl] == 1`
is the edge. Nothing needs discovering, so this is pure §2.5 — the full code is there.

Cues: "each boy can invite at most one girl", "each girl can accept at most one invitation",
"maximum number". Two capacity-one sides plus a maximize means matching, not coloring. Greedy
fails because boy 1 taking his first available girl can strand the only girl boy 2 can reach —
step 2 of the §5.3 table is the augmenting path that recovers it.

### 2493 — Divide Nodes Into the Maximum Number of Groups · bipartite plus layering

The ask: number the groups 1, 2, 3, ...; every node goes in exactly one group; for every edge
`[a, b]` the two group numbers must differ by exactly 1. Maximize the number of groups. Return
−1 if impossible. n ≤ 500, edges ≤ 10⁴.

The logic in four steps.

1. **A grouping is exactly a BFS layering.** "Group numbers differ by exactly 1 across every
   edge" is the definition of a valid BFS level assignment with no same-level edges. So pick a
   root, BFS, and use `level[node]` as the group number.
2. **Impossible ⟺ some component is not bipartite.** An edge inside one BFS level is an odd
   cycle by §2.1, and no numbering can work. Conversely, if the component is bipartite, every
   layering from every root is valid, because levels across an edge differ by at most 1 and
   equal is ruled out.
3. **Per component, try every root.** Different roots give different depths, so the component's
   best is `max over roots of (deepest level reached)`. There is no shortcut — the deepest
   layering is not the tree-diameter endpoint in a general graph. n ≤ 500 makes
   brute-force-over-all-roots the intended solution.
4. **Sum across components.** Components are independent — renumber each one's groups to start
   wherever you like, since no edge crosses components. So the answer adds up.

```java
class Solution {
    public int magnificentSets(int n, int[][] edges) {
        List<List<Integer>> graph = new ArrayList<>();         // 1-indexed nodes
        for (int i = 0; i <= n; ++i) graph.add(new ArrayList<>());
        for (int[] edge : edges) {
            graph.get(edge[0]).add(edge[1]);
            graph.get(edge[1]).add(edge[0]);
        }

        // Step A: label components, so per-component maxima can be kept apart.
        int[] componentId = new int[n + 1];
        Arrays.fill(componentId, -1);
        int componentCount = 0;
        for (int node = 1; node <= n; ++node)
            if (componentId[node] == -1)
                labelComponent(node, componentCount++, graph, componentId);

        // Step B: BFS from EVERY node. Deepest layering wins for that node's component.
        int[] bestGroupsInComponent = new int[componentCount];
        for (int root = 1; root <= n; ++root) {
            int layers = countLayersFrom(root, n, graph);
            if (layers == -1) return -1;                       // same-level edge => odd cycle
            int owner = componentId[root];
            bestGroupsInComponent[owner] = Math.max(bestGroupsInComponent[owner], layers);
        }

        // Step C: components are independent, so the group counts add.
        int total = 0;
        for (int layers : bestGroupsInComponent) total += layers;
        return total;
    }

    private void labelComponent(int start, int id, List<List<Integer>> graph, int[] componentId) {
        ArrayDeque<Integer> bfsQueue = new ArrayDeque<>();
        bfsQueue.add(start);
        componentId[start] = id;
        while (!bfsQueue.isEmpty()) {
            int node = bfsQueue.poll();
            for (int neighbour : graph.get(node))
                if (componentId[neighbour] == -1) {
                    componentId[neighbour] = id;
                    bfsQueue.add(neighbour);
                }
        }
    }

    // Number of BFS layers rooted at `root`, or -1 if an edge joins two nodes in one layer.
    // The -1 case IS the bipartite check, folded into the same pass.
    private int countLayersFrom(int root, int n, List<List<Integer>> graph) {
        int[] level = new int[n + 1];
        Arrays.fill(level, -1);
        level[root] = 1;                                       // groups are 1-indexed
        ArrayDeque<Integer> bfsQueue = new ArrayDeque<>();
        bfsQueue.add(root);
        int deepest = 1;

        while (!bfsQueue.isEmpty()) {
            int node = bfsQueue.poll();
            deepest = Math.max(deepest, level[node]);
            for (int neighbour : graph.get(node)) {
                if (level[neighbour] == -1) {
                    level[neighbour] = level[node] + 1;
                    bfsQueue.add(neighbour);
                } else if (level[neighbour] == level[node]) {
                    return -1;                                 // odd cycle in this component
                }
            }
        }
        return deepest;
    }
}
```

- Time: O(n · (V + E)) = 500 · (500 + 2·10⁴) ≈ 10⁷.
- Space: O(V + E) for the graph plus O(V) per BFS.

Why no separate bipartite pass is needed: `countLayersFrom` already returns −1 on a same-level
edge, and a non-bipartite component produces one from **every** root, not just some. A separate
`isBipartite` pass first is also fine and costs one extra O(V+E).

---

## 4. Follow-up ladder

The interviewer will walk down this list. Have one sentence ready for each.

**1. Is it bipartite?** BFS/DFS 2-coloring, O(V+E). §2.2.

**2. Print the two sides.** Same run, then bucket by `color[]`. Free.

**3. Return the odd cycle when it is not bipartite.** The failing edge plus the two BFS parent
paths, cut at their lowest common ancestor. Verified to return a simple odd cycle on 35 721
non-bipartite random graphs and empty on every bipartite one.

```java
// Empty list => graph IS bipartite. Otherwise a simple cycle of odd length.
static List<Integer> findOddCycle(int[][] graph) {
    final int n = graph.length;
    int[] color = new int[n], parent = new int[n];
    Arrays.fill(color, -1);
    Arrays.fill(parent, -1);

    for (int start = 0; start < n; ++start) {
        if (color[start] != -1) continue;
        color[start] = 0;
        ArrayDeque<Integer> bfsQueue = new ArrayDeque<>();
        bfsQueue.add(start);
        while (!bfsQueue.isEmpty()) {
            int node = bfsQueue.poll();
            for (int neighbour : graph[node]) {
                if (color[neighbour] == -1) {
                    color[neighbour] = color[node] ^ 1;
                    parent[neighbour] = node;                  // remember the BFS tree
                    bfsQueue.add(neighbour);
                } else if (color[neighbour] == color[node]) {
                    // Same color => the two root paths have equal length parity.
                    // Cut both at the lowest common ancestor and join with this edge.
                    List<Integer> pathFromNode = new ArrayList<>(), pathFromNeighbour = new ArrayList<>();
                    for (int walker = node; walker != -1; walker = parent[walker])
                        pathFromNode.add(walker);
                    for (int walker = neighbour; walker != -1; walker = parent[walker])
                        pathFromNeighbour.add(walker);
                    Collections.reverse(pathFromNode);
                    Collections.reverse(pathFromNeighbour);

                    int common = 0;                            // deepest shared index = the LCA
                    while (common + 1 < pathFromNode.size() &&
                           common + 1 < pathFromNeighbour.size() &&
                           pathFromNode.get(common + 1).equals(pathFromNeighbour.get(common + 1))) ++common;

                    List<Integer> cycle = new ArrayList<>(pathFromNode.subList(common, pathFromNode.size()));
                    for (int i = pathFromNeighbour.size() - 1; i > common; --i)
                        cycle.add(pathFromNeighbour.get(i));
                    return cycle;
                }
            }
        }
    }
    return new ArrayList<>();
}
```

**4. Count the valid 2-colorings.** `2^(number of connected components)`. Once one node in a
component is colored, the whole component is forced, and each component chooses independently.
Isolated nodes count as components. Take it mod 1e9+7 if asked.

**5. Remove the fewest EDGES to make it bipartite.** Say the word: this is hard. It is
equivalent to Max-Cut, which is NP-hard, so no polynomial algorithm exists for general graphs.
The vertex version (Odd Cycle Transversal) is NP-hard too, though fixed-parameter tractable in
the number of deletions. Offer what is implementable: n ≤ 20 → brute force the 2ⁿ side
assignments and count crossing edges; large n → a Max-Cut heuristic; planar → polynomial.

**6. Maximum matching.** Kuhn's, O(V·E). §2.5. If the interviewer pushes on size, name
Hopcroft–Karp at O(E·√V).

**7. König's theorem.** In a bipartite graph, **maximum matching size = minimum vertex cover
size** — so "fewest rows and columns to cover every marked cell" is solved by running the same
matching code. Companion: maximum independent set = V − maximum matching.

**8. Weighted assignment.** Each pair has a cost or profit and you want the best total, not the
most pairs. Name the **Hungarian algorithm**, O(n³), or min-cost max-flow. Do not attempt it
from scratch under time pressure.

**9. Perfect matching existence.** Hall's marriage condition: a perfect matching on the left
exists iff every subset S of the left side has |neighbours(S)| ≥ |S|. Checking it directly is
exponential; just run the matching and compare against the left-side size.

---

## 5. Worked examples

### 5.1 The disconnected-graph trap · LC 785 — Is Graph Bipartite?

**The problem (as an interviewer would say it)**
You have a set of servers and a list of pairs that must never share a rack, because each pair
generates interference. You have exactly two racks. Given, for every server, the list of
servers it interferes with, decide whether you can place every server in one of the two racks
with no interfering pair together.

**Input / Output**
- Input: `graph`, where `graph[u]` is the list of nodes adjacent to `u`. Undirected, so `v` in
  `graph[u]` implies `u` in `graph[v]`.
- Output: `true` if a valid two-way split exists, else `false`.
- Constraints: 1 ≤ n ≤ 100, no self-edges, no parallel edges, graph may be disconnected.

**Example**
```
Input:  graph = [[1],[0],[3,4],[2,4],[2,3]]
Output: false
Why:    nodes 0-1 are a clean pair, but 2-3-4 is a triangle, and a triangle is an odd cycle.
```

**How to recognise it (under 2 minutes)**
- "two racks" / "two groups" / "two teams" → a 2-coloring question.
- Constraints are on *pairs must differ*, not on paths or costs → no BFS distance needed, only
  parity.
- The graph is given as an adjacency list with no promise of connectivity → the outer loop over
  all start nodes is mandatory.
- "decide whether" → the answer is a bool, so this is the check family, not matching.

**The idea in plain words**
Paint any unpainted node 0. Paint all its neighbours 1, their neighbours 0, and so on outward.
If you ever meet a neighbour that is already painted the same color as the node you are
standing on, that edge joins two nodes on the same side and the split is impossible. When one
component finishes with no clash, move to the next unpainted node and start again.

*Key insight:* the color is just BFS level parity. A same-color edge is exactly an odd cycle,
so this one loop answers both "is it bipartite" and "is there an odd cycle".

**Approach step by step**
1. Fill `color` with −1 meaning unpainted.
2. For every node `start` with `color[start] == -1`, paint it 0 and push it.
3. Pop a node. For each neighbour: if unpainted, paint the opposite color and push. If painted
   the same color, return false.
4. If all components finish, return true.

**Complexity**
- Time: O(V + E) because each node is enqueued once and each edge is inspected from both ends.
- Space: O(V) for `color` plus O(V) for the queue.

**Edge cases to say out loud**
- Empty graph or a single node with no edges → `true`, one component, nothing to violate.
- A self-loop `u—u` → **never bipartite**. `color[u] == color[u]` fires immediately, which is
  the right answer because a self-loop is a cycle of length 1, which is odd. LC 785 forbids
  them, but a follow-up may not.
- Disconnected graph where component 1 is fine and component 2 is a triangle → must return
  false. This is the trap.
- Every node isolated → `true`, and there are 2^n valid colorings.
- An even cycle of any length → `true`. A tree of any shape → always `true`, trees have no
  cycles at all.

**Java solution**
See §2.2 — that code is exactly this answer.

**State-wise dry run**
Input: `graph = [[1],[0],[3,4],[2,4],[2,3]]`

| Step | queue | color[] | Action |
|---|---|---|---|
| 1 | [0] | [0,-1,-1,-1,-1] | start=0 unpainted, paint 0, enqueue |
| 2 | [1] | [0,1,-1,-1,-1] | pop 0; neighbour 1 unpainted → paint 1, enqueue |
| 3 | [] | [0,1,-1,-1,-1] | pop 1; neighbour 0 has color 0 ≠ 1, no clash. Component 1 clean |
| 4 | [] | [0,1,-1,-1,-1] | start=1 already painted, skip |
| 5 | [2] | [0,1,0,-1,-1] | start=2 unpainted, paint 0, enqueue. **Second component begins** |
| 6 | [3,4] | [0,1,0,1,1] | pop 2; neighbours 3 and 4 unpainted → paint both 1, enqueue |
| 7 | [4] | [0,1,0,1,1] | pop 3; neighbour 2 color 0 ≠ 1 ok; neighbour 4 color **1 == 1** → return false |

Answer: **false**. Step 7 is the whole problem — the clash is in the second component, so a
solution that stopped after step 3 would have answered `true`.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 886 — Possible Bipartition**: identical, but you build the adjacency list from the
  dislike pairs first and the people are 1-indexed.
- **LC 2493 — Divide Nodes Into the Maximum Number of Groups**: same coloring as a gate, then a
  maximization on top.

---

### 5.2 Numbered groups with unit steps · LC 2493 — Divide Nodes Into the Maximum Number of Groups

**The problem (as an interviewer would say it)**
You are laying out a pipeline of processing stages numbered 1, 2, 3, and so on. Every stage
holds a set of jobs. Some pairs of jobs must hand off directly to each other, and a direct
handoff is only legal between consecutive stages. Every job must sit in exactly one stage. Use
as many stages as possible. Report the maximum number of stages, or −1 if no legal layout
exists.

**Input / Output**
- Input: `n` (nodes 1..n), `edges` where `edges[i] = [a, b]` is undirected.
- Output: maximum number of groups, or −1.
- Constraints: 1 ≤ n ≤ 500, 1 ≤ edges.length ≤ 10⁴, no self-loops, no repeated edges, graph may
  be disconnected.

**Example**
```
Input:  n = 6, edges = [[1,2],[1,4],[1,5],[2,6],[2,3],[4,6]]
Output: 4
Why:    rooting the layering at node 3 gives levels {3} {2} {1,6} {4,5} — four stages.
```

**How to recognise it (under 2 minutes)**
- "differ by exactly 1" across every edge → a BFS layering, because BFS levels differ by at
  most 1 and never by 0 in a bipartite graph.
- "or return −1" → there is an impossibility condition, and for a layering it is an odd cycle.
- "maximum number of groups" → after the feasibility gate this is a maximization, so try every
  root.
- n ≤ 500 with edges ≤ 10⁴ → O(n·(V+E)) ≈ 10⁷ is deliberately allowed, so brute force the root.

**The idea in plain words**
First check feasibility. Layer the graph by BFS from a root and look at each edge. Every edge
lands either between consecutive levels, which is legal, or inside one level, which is illegal.
An inside-one-level edge means an odd cycle, and that kills the whole answer with −1.

Then maximize. A layering rooted at a shallow node gives few levels; rooted at an end node it
gives many. Since n is only 500, run the BFS from every single node and keep the deepest result
for each component.

Finally add up. No edge crosses between components, so each component picks its own best
independently and the totals sum.

*Key insight:* the feasibility check and the depth count are the same BFS. Return −1 from
inside it the moment two nodes in one level are adjacent.

**Approach step by step**
1. Build the undirected adjacency list, sized `n + 1` for 1-indexing.
2. Label every node with a component id using one BFS per unlabelled node.
3. For every node `root` in 1..n, BFS from it counting layers. If any edge joins two nodes in
   the same layer, return −1 immediately.
4. Keep `max(layers)` per component id.
5. Return the sum of the per-component maxima.

**Complexity**
- Time: O(n · (V + E)) because step 3 runs a full BFS from each of the n roots.
- Space: O(V + E) for the graph, O(V) per BFS.

**Edge cases to say out loud**
- A single node with no edges → 1 group, not 0. Levels start at 1.
- A triangle anywhere → −1, even if the rest of the graph is a clean path.
- Two separate paths of 2 nodes each → 2 + 2 = 4, which is the whole point of summing per
  component rather than taking a global maximum.
- A star with centre 1 and leaves 2, 3, 4 → 3 groups, from a leaf root, not 2 from the centre.
  This is why every root must be tried.
- Best root is not necessarily a diameter endpoint in a general graph, so a two-BFS tree trick
  does not transfer here.

**Java solution**
See §3, LC 2493 — that code is exactly this answer.

**State-wise dry run**
Input: `n = 6`, `edges = [[1,2],[1,4],[1,5],[2,6],[2,3],[4,6]]`, tracing `countLayersFrom(3)`.

Adjacency: `1:[2,4,5]  2:[1,6,3]  3:[2]  4:[1,6]  5:[1]  6:[2,4]`

| Step | queue | level[1..6] | deepest | Action |
|---|---|---|---|---|
| 1 | [3] | [-,-,1,-,-,-] | 1 | root 3 gets level 1 |
| 2 | [2] | [-,2,1,-,-,-] | 1 | pop 3; neighbour 2 unlevelled → level 2 |
| 3 | [1,6] | [3,2,1,-,-,3] | 2 | pop 2; neighbours 1 and 6 unlevelled → level 3; neighbour 3 has level 1 ≠ 2, ok |
| 4 | [6,4,5] | [3,2,1,4,4,3] | 3 | pop 1; neighbours 4 and 5 unlevelled → level 4; neighbour 2 level 2 ≠ 3, ok |
| 5 | [4,5] | [3,2,1,4,4,3] | 3 | pop 6; neighbour 2 level 2, neighbour 4 level 4 — both differ from 3, ok |
| 6 | [5] | [3,2,1,4,4,3] | 4 | pop 4; neighbours 1 (3) and 6 (3) differ from 4, ok |
| 7 | [] | [3,2,1,4,4,3] | 4 | pop 5; neighbour 1 level 3 ≠ 4, ok. Queue empty |

`countLayersFrom(3)` returns **4**. For contrast, `countLayersFrom(1)` returns only 3: levels
`{1} {2,4,5} {6,3}`. One component, so the answer is the maximum over all six roots.

Answer: **4**. Step 7 shows the deepest layering, and it came from root 3, not from root 1 —
which is the reason the code loops over every root instead of starting at node 1.

---

### 5.3 Maximizing pairs · LC 1820 — Maximum Number of Accepted Invitations

**The problem (as an interviewer would say it)**
You are pairing mentors with mentees. A matrix tells you which mentor is willing to take which
mentee. Each mentor takes at most one mentee, and each mentee accepts at most one mentor.
Maximize the number of pairs formed.

**Input / Output**
- Input: `grid`, `boys x girls` matrix of 0/1. `grid[boy][girl] == 1` means the pair is allowed.
- Output: maximum number of disjoint allowed pairs.
- Constraints: 1 ≤ boys, girls ≤ 200, entries are 0 or 1.

**Example**
```
Input:  grid = [[1,0,1,0],[1,0,0,0],[0,0,1,0],[1,1,1,0]]
Output: 3
Why:    boy0→girl2, boy1→girl0, boy3→girl1. Boy2 only wants girl2, who is taken, so 3 is the cap.
```

**How to recognise it (under 2 minutes)**
- Two clearly separate sides, and each side's nodes have capacity one → maximum matching.
- "maximum number of pairs" → maximization, so coloring is the wrong family.
- A matrix of allowed pairs is a bipartite adjacency matrix in disguise.
- Sizes ≤ 200 → O(V·E) = 8·10⁶ is fine, no need for Hopcroft–Karp.

**The idea in plain words**
Take the boys one at a time. For the current boy, walk his allowed girls. If a girl is free,
pair them and move on. If she is taken, ask her current partner to move to some other girl he
is allowed. That request recurses. If the chain of requests ends at a free girl, every boy in
the chain shifts one seat over and the total number of pairs goes up by one. If the chain dead
ends, this boy stays unmatched and you never revisit him.

*Key insight:* the chain of requests is an augmenting path. Flipping it keeps every node at one
partner and adds exactly one pair, so a greedy pass per boy plus this one rescue mechanism is
enough to reach the true maximum.

**Approach step by step**
1. `girlPartner[girl] = -1` for all girls. `matchedPairs = 0`.
2. For each boy: create a fresh `visitedGirl` array and run the DFS.
3. In the DFS, for each allowed unvisited girl: mark her visited; if she is free or her partner
   can be re-seated, set her partner to this boy and return true.
4. Count one more pair each time the DFS succeeds.

**Complexity**
- Time: O(V·E) = O(boys · boys · girls) worst case, 8·10⁶ at the limits.
- Space: O(girls) for the partner array, O(girls) for `visitedGirl`, recursion depth ≤ boys.

**Edge cases to say out loud**
- All-zero grid → 0 pairs.
- More boys than girls → answer capped at `girls`, and the extra boys simply fail their DFS.
- A boy whose only girl is already taken by a boy with no alternative → he stays unmatched, as
  boy2 does in the trace below.
- Hoisting `visitedGirl` outside the per-boy loop → every boy after the first fails. Classic bug.
- A column of all 1s means that girl is reachable by everyone, but she still takes exactly one.

**Java solution**
See §2.5 — that code is exactly this answer.

**State-wise dry run**
Input: `grid = [[1,0,1,0],[1,0,0,0],[0,0,1,0],[1,1,1,0]]`

Allowed girls per boy: `boy0: {0,2}  boy1: {0}  boy2: {2}  boy3: {0,1,2}`

| Step | boy | DFS chain of requests | girlPartner after | matchedPairs | What happened |
|---|---|---|---|---|---|
| 1 | 0 | girl0 is free | g0→b0 | 1 | Simple grab, no recursion |
| 2 | 1 | girl0 taken by boy0 → boy0 tries girl2, free | g0→b1, g2→b0 | 2 | **Augmenting path.** boy0 shifted to girl2, boy1 took girl0 |
| 3 | 2 | girl2 taken by boy0 → boy0 tries girl0 → taken by boy1 → boy1 has no other girl → dead end | unchanged | 2 | No augmenting path. boy2 abandoned, correctly |
| 4 | 3 | girl0 taken by boy1 → boy1 dead ends; then girl1 is free | g0→b1, g1→b3, g2→b0 | 3 | Second girl tried, free, matched |

Answer: **3**. Step 2 is the mechanism the whole algorithm exists for: a greedy pass alone
would have left boy1 unmatched instead of moving boy0 aside.

**Same pattern, small change (submit these on LeetCode too)**
- **LC 1066 — Campus Bikes II**: weighted assignment, so bitmask DP or Hungarian, not plain
  matching.
- **Min rows + columns to cover every 1 in a matrix**: König's theorem turns it into this exact
  matching code.

---

## 6. Assigned-problems table

| LC | Cue in the statement | Variant | Trap | Follow-up to expect |
|---|---|---|---|---|
| **785** Is Graph Bipartite | adjacency list given, "two groups", true/false | vanilla BFS/DFS 2-coloring, O(V+E) | outer loop over ALL components; a clean first component proves nothing | return the odd cycle; print the two sides; count colorings = 2^components |
| **886** Possible Bipartition | "dislikes[i] = [a,b]", people 1..n | build the adjacency list first, then identical coloring | 1-indexing → size arrays `n+1`; people with no dislikes are isolated components | stream the dislikes online → DSU with parity (§7.2); "smallest number of groups if 2 is impossible" is graph coloring, NP-hard |
| **1820** Max Accepted Invitations | two sides given, capacity 1 each, "maximum number" | Kuhn's augmenting path, O(V·E) | `visitedGirl` must reset per boy; never reset `girlPartner`; greedy is wrong | print the pairs; weights → Hungarian; big input → Hopcroft–Karp O(E√V) |
| **2493** Divide Into Max Groups | "differ by exactly 1", "maximum groups", "or −1" | bipartite gate + BFS layering from every root, summed per component | must try every root, not just node 1; sum per component, do not take a global max; levels start at 1 | why is a diameter-endpoint shortcut wrong on general graphs; what if edges may differ by at most 1 instead of exactly 1 |

---

## 7. Tradeoffs

### 7.1 BFS versus DFS coloring

| | BFS | DFS |
|---|---|---|
| Correctness | identical, both are level-parity | identical |
| Time / space | O(V+E) / O(V) | O(V+E) / O(V) |
| Stack risk | none, explicit queue | recursion depth = longest path; a 10⁵-node path overflows |
| Gives BFS levels for free | **yes** — needed by LC 2493 | no, DFS depth is not the level |
| Recovering the odd cycle | needs a `parent[]` array plus an LCA cut | the recursion stack already holds the path |
| Code length | slightly longer | shorter |

Default to BFS. It never overflows, and the level array is the payload that LC 2493 and any
layering follow-up needs. Switch to DFS only when the ask is "give me the actual odd cycle" and
you want the stack to hand you the path.

### 7.2 When DSU with parity replaces coloring

Coloring needs the whole graph up front, because BFS walks it. If the conflicts **stream in**
one at a time and you must answer "still possible?" after each one, there is no graph to walk
yet. That is DSU's case.

**The trick: an enemy shadow node.** For each person `x`, invent a second node `x + n` meaning
"the side opposite to x". Then "x and y are enemies" becomes two unions:

- `unite(x, y + n)` — x sits with y's opposite side.
- `unite(y, x + n)` — y sits with x's opposite side.

The conflict test is: before uniting, if `x` and `y` are already in the same set, they are
already forced onto the same side, so the constraint is unsatisfiable.

```java
static class DisjointSet {
    int[] parent, setSize;
    DisjointSet(int n) {
        parent = new int[n];
        setSize = new int[n];
        Arrays.fill(setSize, 1);
        for (int i = 0; i < n; ++i) parent[i] = i;
    }
    int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }   // compress
    boolean sameSet(int a, int b) { return find(a) == find(b); }
    void unite(int a, int b) {
        a = find(a); b = find(b);
        if (a == b) return;
        if (setSize[a] < setSize[b]) { int t = a; a = b; b = t; }      // union by size keeps trees shallow
        parent[b] = a;
        setSize[a] += setSize[b];
    }
}

// LC 886 again, DSU version. Nodes 1..n are people, n+1..2n are their "opposite side" shadows.
static boolean possibleBipartition(int n, int[][] dislikes) {
    DisjointSet dsu = new DisjointSet(2 * n + 1);
    for (int[] pairOfPeople : dislikes) {
        int first = pairOfPeople[0], second = pairOfPeople[1];
        if (dsu.sameSet(first, second)) return false;    // already forced onto one side
        dsu.unite(first, second + n);                    // first joins second's opposite
        dsu.unite(second, first + n);                    // second joins first's opposite
    }
    return true;
}
```

| | 2-coloring | DSU with parity shadows |
|---|---|---|
| Needs the full graph first | yes | **no** — answers after each incoming pair |
| Time | O(V+E) | O(E·α), effectively O(E) |
| Space | O(V+E) for the adjacency list | O(V), no adjacency list at all |
| Gives you the actual two sides | **yes**, `color[]` | only via `sameSet(x, 1)`-style queries per node |
| Gives you BFS levels | yes | no |
| Gives you the odd cycle | yes, with `parent[]` | no |
| Right choice for | 785, 2493, anything needing levels or the cycle | 886 phrased as a stream, online "add a constraint" queries |

Rule of thumb: **static graph, need structure → color it. Streaming constraints, need only
feasibility → DSU with shadows.** The same shadow encoding generalises to any "these two must
differ" constraint, which is why it also shows up in parity and XOR-constraint problems.

---

## Verification

The C++ originals of the code blocks above were compiled and tested as follows; this Java translation was not re-run:

- **785** BFS, DFS, and pair-shaped versions agree on both LC examples, a disconnected bipartite
  graph, the disconnected-triangle trap, a self-loop, and an empty graph. **886** BFS and DSU
  versions agree on all cases including the 5-cycle. **2493** matches the LC examples (4, −1)
  plus single node, path of 4, two disjoint paths, and the star.
- **1820** Kuhn's matches a subset-DP brute force on 400 random grids up to 6×6.
- **Colored-at-pop variant**: 0 answer disagreements over 200 000 random graphs, but 4097 pushes
  versus 128 on K(64,64) — the O(E) queue is the real defect.
- **findOddCycle**: a simple odd cycle with real edges on all 35 721 non-bipartite random graphs,
  empty on all 64 279 bipartite ones.
