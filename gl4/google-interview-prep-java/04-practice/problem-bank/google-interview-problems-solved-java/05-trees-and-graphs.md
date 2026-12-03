# Trees and Graphs -- Google Interview Problems

---

## 1. Compute Distance-Sum from Every Tree Node (Sum of Distances in Tree, LC 834)

**Pattern:** Rerooting technique (two-pass DFS on unrooted trees)

**Key Insight:** Computing the sum of distances from scratch for each node would be O(n^2).
Instead, compute it once for the root, then "reroot" the tree in O(1) per edge:
when we move the root from parent u to child v, nodes in v's subtree (count[v] of them)
each get 1 closer, while nodes outside v's subtree (n - count[v] of them) each get 1 farther.
So `result[v] = result[u] - count[v] + (n - count[v])`.

```java
import java.util.*;

int[] sumOfDistancesInTree(int n, int[][] edges) {
    /*
    Given a tree of n nodes (0..n-1) and edges list,
    return an array where result[i] = sum of distances from node i to all other nodes.

    Strategy (Rerooting / Two-Pass DFS):
      Pass 1 (post-order): Root the tree at node 0.
        - count[u] = size of subtree rooted at u (including u itself).
        - dist_sum[0] = sum of distances from node 0 to every other node.
          We accumulate this during the DFS: each node v at depth d contributes d to dist_sum[0].
          Equivalently, each edge on the path from 0 to v contributes 1 for every node in v's subtree,
          so dist_sum[0] = sum over all children c of root's subtree edges: count[c].

      Pass 2 (pre-order): Reroot from parent u to child v.
        - result[v] = result[u] - count[v] + (n - count[v])
        - Intuition:
            * count[v] nodes (in v's subtree) each become 1 step CLOSER  -> subtract count[v]
            * (n - count[v]) nodes (outside v's subtree) each become 1 step FARTHER -> add (n - count[v])
    */

    // ----- Build adjacency list -----
    // We store the tree as an undirected graph.
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]);
        adj.get(e[1]).add(e[0]);
    }

    // ----- Arrays we need -----
    int[] count = new int[n];   // count[u] = number of nodes in subtree of u (init 1 for the node itself)
    Arrays.fill(count, 1);
    int[] result = new int[n];  // result[u] = sum of distances from u to all other nodes

    // ============================================================
    // PASS 1: Post-order DFS from root 0
    // Goal: fill count[] and compute result[0] (dist_sum for root).
    // ============================================================
    // (Java lambdas cannot be self-recursive, so dfs1 / dfs2 are written as
    //  methods that take adj/count/result/n as parameters.)
    dfs1(0, -1, adj, count, result);  // root the tree at node 0, no parent (-1)

    // ============================================================
    // PASS 2: Pre-order DFS from root 0
    // Goal: compute result[v] for every v using the rerooting formula.
    // ============================================================
    dfs2(0, -1, adj, count, result, n);  // start rerooting from root 0

    return result;
}

void dfs1(int node, int parent, List<List<Integer>> adj, int[] count, int[] result) {
    /*
    After this call:
      - count[node] is set to the subtree size of `node`.
      - result[0] accumulates contributions: for every node v in node's subtree,
        the edge (parent -> node) is on the path from root to v, so it contributes
        count[node] to result[0] (one unit of distance for each of those nodes).
        We add count[node] after processing children so count[node] is fully computed.
    */
    for (int neighbor : adj.get(node)) {
        if (neighbor == parent)
            continue;                              // skip the edge back to parent
        dfs1(neighbor, node, adj, count, result);  // recurse into child first (post-order)
        count[node] += count[neighbor];            // accumulate subtree size from child
        // Every node in neighbor's subtree uses the edge (node -> neighbor).
        // That edge contributes 1 distance unit per node in neighbor's subtree.
        result[0] += count[neighbor];
    }
}

void dfs2(int node, int parent, List<List<Integer>> adj, int[] count, int[] result, int n) {
    /*
    When we move the "root" from `parent` to `node`:
      - The count[node] nodes in node's subtree each get 1 closer  -> -count[node]
      - The (n - count[node]) nodes outside get 1 farther           -> +(n - count[node])
    So: result[node] = result[parent] - count[node] + (n - count[node])
    */
    for (int neighbor : adj.get(node)) {
        if (neighbor == parent)
            continue;
        // Apply the rerooting formula BEFORE recursing (pre-order)
        result[neighbor] = result[node] - count[neighbor] + (n - count[neighbor]);
        dfs2(neighbor, node, adj, count, result, n);
    }
}


// ---------- DRY RUN ----------
// Tree with 4 nodes, edges = [[0,1],[1,2],[1,3]]
//
//       0
//       |
//       1
//      / \
//     2   3
//
// n = 4
//
// === PASS 1 (post-order DFS from root 0) ===
//
// DFS call order: dfs1(0, -1)
//   -> dfs1(1, 0)
//       -> dfs1(2, 1)    -- leaf, no unvisited neighbors
//            count[2] = 1 (just itself)
//            Back in dfs1(1,0): count[1] += count[2] = 1+1 = 2
//            result[0] += count[2] = 0+1 = 1
//       -> dfs1(3, 1)    -- leaf, no unvisited neighbors
//            count[3] = 1
//            Back in dfs1(1,0): count[1] += count[3] = 2+1 = 3
//            result[0] += count[3] = 1+1 = 2
//       Back in dfs1(0,-1): count[0] += count[1] = 1+3 = 4
//       result[0] += count[1] = 2+3 = 5
//
// After Pass 1:
//   count = [4, 3, 1, 1]
//   result[0] = 5
//
// Manual verification of result[0]:
//   dist(0,0)=0, dist(0,1)=1, dist(0,2)=2, dist(0,3)=2  -> total = 5  Correct!
//
// === PASS 2 (pre-order rerooting from root 0) ===
//
// dfs2(0, -1):
//   neighbor = 1:
//     result[1] = result[0] - count[1] + (n - count[1])
//               = 5 - 3 + (4 - 3)
//               = 5 - 3 + 1 = 3
//     dfs2(1, 0):
//       neighbor = 2:
//         result[2] = result[1] - count[2] + (n - count[2])
//                   = 3 - 1 + (4 - 1)
//                   = 3 - 1 + 3 = 5
//       neighbor = 3:
//         result[3] = result[1] - count[3] + (n - count[3])
//                   = 3 - 1 + (4 - 1)
//                   = 3 - 1 + 3 = 5
//
// Final result = [5, 3, 5, 5]
//
// Manual verification:
//   From node 0: 0+1+2+2 = 5  Correct!
//   From node 1: 1+0+1+1 = 3  Correct!
//   From node 2: 2+1+0+2 = 5  Correct!
//   From node 3: 2+1+2+0 = 5  Correct!
//
// Time: O(n)   -- two DFS passes, each visiting every node once
// Space: O(n)  -- adjacency list + count/result arrays + recursion stack
```

---

## 2. Find Cheapest Common Ancestor in a Tree

**Pattern:** Ancestor traversal using parent array

**Key Insight:** Given a tree stored as a parent array (parent[i] = parent of node i, root has parent -1),
and a price array (price[i] = cost of node i), find the common ancestor of nodes a and b
that has the minimum price. Walk up from a collecting all ancestors and their prices into a set/dict,
then walk up from b checking for intersection. Among all common ancestors, return the cheapest.

```java
import java.util.*;

int cheapestCommonAncestor(int[] parent, int[] price, int a, int b) {
    /*
    Given:
      - parent[i]: parent of node i (-1 for root)
      - price[i]: cost/price of node i
      - a, b: two nodes in the tree
    Return: the common ancestor of a and b with the minimum price.

    Approach:
      1. Walk from a up to root, storing every ancestor (including a itself)
         in a map mapping node -> price.
      2. Walk from b up to root. At each step, if the current node is in a's
         ancestor set, it's a common ancestor -- track the one with min price.
      3. Return the cheapest common ancestor found.

    Why this works: Every ancestor of a and every ancestor of b form two chains
    from those nodes up to the root. The common ancestors are exactly the nodes
    that appear in both chains (from the LCA up to the root). We want the one
    with minimum price among those.
    */

    // Step 1: Collect all ancestors of a (including a itself) with their prices.
    // We walk from a upward using the parent array until we reach -1 (above root).
    Map<Integer, Integer> ancestorsOfA = new HashMap<>();   // node -> price
    int current = a;
    while (current != -1) {
        ancestorsOfA.put(current, price[current]);   // record this ancestor
        current = parent[current];                    // move to parent
    }

    // Step 2: Walk from b upward, checking each node against a's ancestors.
    // Track the common ancestor with the smallest price.
    int bestNode = -1;
    int bestPrice = Integer.MAX_VALUE;
    current = b;
    while (current != -1) {
        if (ancestorsOfA.containsKey(current)) {
            // current is a common ancestor of both a and b
            if (price[current] < bestPrice) {
                bestPrice = price[current];
                bestNode = current;
            }
        }
        current = parent[current];                    // move to parent
    }

    return bestNode;   // node ID of the cheapest common ancestor
}


// ---------- DRY RUN ----------
// Tree:
//         0 (price=10)
//        / \
//       1   2
//    (p=3) (p=7)
//      / \
//     3   4
//  (p=5) (p=1)
//
// parent = [-1, 0, 0, 1, 1]
// price  = [10, 3, 7, 5, 1]
// Query: a=3, b=4
//
// Step 1: Walk from a=3 upward:
//   current=3 -> ancestors_of_a = {3: 5}
//   current=parent[3]=1 -> ancestors_of_a = {3: 5, 1: 3}
//   current=parent[1]=0 -> ancestors_of_a = {3: 5, 1: 3, 0: 10}
//   current=parent[0]=-1 -> stop
//
// Step 2: Walk from b=4 upward:
//   current=4 -> 4 not in ancestors_of_a -> skip
//   current=parent[4]=1 -> 1 IS in ancestors_of_a -> price[1]=3, best=(1, 3)
//   current=parent[1]=0 -> 0 IS in ancestors_of_a -> price[0]=10, 10 > 3, no update
//   current=parent[0]=-1 -> stop
//
// Common ancestors: {1 (price=3), 0 (price=10)}
// Cheapest: node 1 with price 3
// Return: 1
//
// Query: a=3, b=2
//   Ancestors of 3: {3:5, 1:3, 0:10}
//   Walk from 2: 2 not in set -> parent=0, 0 IS in set, price=10 -> best=(0,10)
//   Only common ancestor is 0 (the root). Return: 0
//
// Time: O(h) where h = height of tree (two walks up the tree)
// Space: O(h) for the ancestors_of_a map
```

---

## 3. Validate Parent Array Forms a Tree

**Pattern:** Structural validation (root check + connectivity + cycle detection)

**Key Insight:** A valid parent array for an n-node tree must satisfy:
1. Exactly one root (exactly one index i where parent[i] == -1).
2. No cycles -- following parent pointers from any node must eventually reach the root.
3. All nodes connected to the root -- every node must be reachable from (or reach) the root.

We can check all three by walking up from each node and verifying we reach the root
within n steps (if we take more, there's a cycle).

```java
import java.util.*;

boolean validateParentArray(int[] parent) {
    /*
    Given parent[i] = parent of node i (-1 means i is a root),
    return true if this forms a valid tree, false otherwise.

    Conditions for a valid tree:
      1. Exactly one root (one node with parent[i] == -1)
      2. No cycles in the parent pointers
      3. All n nodes are connected (all can reach the root)

    Approach: First check the root count. Then for each node, walk up the
    parent chain. If we reach the root within n steps, this node is fine.
    If we exceed n steps, we've detected a cycle. We use a "visited" cache
    to avoid re-walking nodes we've already verified.
    */
    int n = parent.length;

    // --- Check 1: Exactly one root ---
    int root = -1;
    int rootCount = 0;
    for (int i = 0; i < n; i++) {
        if (parent[i] == -1) {
            root = i;
            rootCount++;
        }
    }
    if (rootCount != 1) {
        // Either no root or multiple roots -> not a valid tree
        return false;
    }

    // --- Check 2 & 3: No cycles, all connected to root ---
    // State for each node:
    //   0 = unvisited
    //   1 = confirmed valid (reaches root without cycle)
    //   2 = currently being visited in this walk (used for cycle detection)
    int[] state = new int[n];
    state[root] = 1;  // root is trivially valid

    for (int i = 0; i < n; i++) {
        if (state[i] == 1)
            continue;  // already confirmed valid

        // Walk up from node i, collecting the path
        List<Integer> path = new ArrayList<>();   // nodes visited in this walk
        int current = i;

        while (current != -1 && state[current] == 0) {
            state[current] = 2;      // mark as "in current walk"
            path.add(current);
            current = parent[current];
        }

        // Determine outcome:
        if (current == -1) {
            // We went past the root somehow? parent[root] should be -1
            // and state[root] should be 1, so this means we hit a node
            // whose parent is -1 but isn't the designated root.
            // This shouldn't happen since we already checked only one root exists.
            // But if parent values are out of range, this catches it.
            // (Java: an out-of-range parent value would throw ArrayIndexOutOfBoundsException
            //  instead of being silently caught, so validate the range first if needed.)
            return false;
        }

        if (state[current] == 2) {
            // We looped back to a node in the current walk -> CYCLE
            return false;
        }

        if (state[current] == 1) {
            // We reached a node already confirmed valid -> all nodes in path are valid
            for (int node : path) {
                state[node] = 1;
            }
        }
    }

    // Final check: are all nodes confirmed valid?
    for (int s : state) {
        if (s != 1) return false;
    }
    return true;
}


// ---------- DRY RUN ----------
// Example 1: VALID tree
// parent = [-1, 0, 0, 1, 1]
//
// Tree:       0
//            / \
//           1   2
//          / \
//         3   4
//
// roots = [0], so root = 0. One root -- good.
// state = [1, 0, 0, 0, 0]   (root marked valid)
//
// i=0: state[0]=1, skip
// i=1: state[1]=0, walk up:
//       current=1, state[1]=2, path=[1], current=parent[1]=0
//       state[0]=1 -> reached valid node!
//       Mark path [1] as valid: state=[1,1,0,0,0]
// i=2: state[2]=0, walk up:
//       current=2, state[2]=2, path=[2], current=parent[2]=0
//       state[0]=1 -> valid!
//       Mark path [2]: state=[1,1,1,0,0]
// i=3: state[3]=0, walk up:
//       current=3, state[3]=2, path=[3], current=parent[3]=1
//       state[1]=1 -> valid!
//       Mark path [3]: state=[1,1,1,1,0]
// i=4: state[4]=0, walk up:
//       current=4, state[4]=2, path=[4], current=parent[4]=1
//       state[1]=1 -> valid!
//       Mark path [4]: state=[1,1,1,1,1]
//
// All states are 1 -> return true
//
// Example 2: CYCLE (invalid)
// parent = [-1, 2, 1]
// Node 1's parent is 2, node 2's parent is 1 -> cycle between 1 and 2
//
// roots = [0], root = 0.
// state = [1, 0, 0]
//
// i=1: walk up:
//   current=1, state[1]=2, path=[1], current=parent[1]=2
//   current=2, state[2]=2, path=[1,2], current=parent[2]=1
//   state[1]=2 -> we looped back to a node in the current walk -> CYCLE!
//   return false
//
// Example 3: DISCONNECTED (invalid)
// parent = [-1, 0, 2]
// Node 2's parent is itself (self-loop, effectively disconnected)
//
// roots = [0], root = 0.
// state = [1, 0, 0]
//
// i=1: walk to 0, valid. state=[1,1,0]
// i=2: current=2, state[2]=2, path=[2], current=parent[2]=2
//       state[2]=2 -> cycle (self-loop)! return false
//
// Time: O(n) -- each node is visited at most twice (once in its own walk, once as part of another)
// Space: O(n) for state array and path list
```

---

## 4. Find All Recipes That Can Be Produced (Topological Sort on Recipes)

**Pattern:** Topological sort (Kahn's algorithm / BFS-based)

**Key Insight:** Recipes depend on other recipes or raw supplies. Model this as a DAG:
each recipe is a node with incoming edges from its ingredients. Raw supplies have no dependencies.
Use Kahn's algorithm: start with all supplies (in-degree 0 effectively), then enable recipes
whose ingredients are all available. A recipe becomes "available" when all its dependencies
are satisfied.

```java
import java.util.*;

List<String> findAllRecipes(String[] recipes,
                            List<List<String>> ingredients,
                            String[] supplies) {
    /*
    Given:
      - recipes: list of recipe names, e.g. ["bread", "sandwich"]
      - ingredients: list of lists, ingredients[i] = list of ingredients for recipes[i]
        An ingredient can be a raw supply or another recipe.
      - supplies: list of raw supplies available, e.g. ["flour", "water", "meat"]
    Return: list of all recipes that can be made.

    Approach (Kahn's Algorithm / Topological Sort):
      1. Build a dependency graph:
         - For each recipe, track how many ingredients are still "unsatisfied" (in-degree).
         - For each ingredient, track which recipes depend on it (reverse adjacency).
      2. Initialize a queue with all raw supplies (they're immediately available).
      3. BFS: pop an available item. For each recipe that depends on it,
         decrement that recipe's unsatisfied count. If count hits 0, the recipe
         is now producible -- add it to the queue (it might be an ingredient for others).
      4. Collect all recipes that became producible.
    */

    // --- Build the dependency graph ---
    // inDegree[recipe] = number of ingredients not yet available
    // dependents[item] = list of recipes that need `item` as an ingredient
    Set<String> recipeSet = new HashSet<>(Arrays.asList(recipes));        // for quick lookup
    Map<String, Integer> inDegree = new HashMap<>();                      // only track in-degree for recipes
    Map<String, List<String>> dependents = new HashMap<>();               // item -> [recipes that need this item]

    for (int i = 0; i < recipes.length; i++) {
        inDegree.put(recipes[i], ingredients.get(i).size());   // starts at total ingredient count
        for (String ing : ingredients.get(i)) {
            dependents.computeIfAbsent(ing, x -> new ArrayList<>()).add(recipes[i]);  // recipe depends on ing
        }
    }

    // --- Kahn's BFS ---
    Deque<String> q = new ArrayDeque<>();              // start with all raw supplies (they're "available")
    for (String s : supplies) {
        q.offer(s);
    }
    Set<String> available = new HashSet<>(Arrays.asList(supplies));  // track what's been made available
    List<String> producible = new ArrayList<>();       // recipes we can produce (our answer)

    while (!q.isEmpty()) {
        String item = q.poll();                        // this item is now available

        // Check every recipe that depends on this item
        if (dependents.containsKey(item)) {
            for (String recipe : dependents.get(item)) {
                inDegree.merge(recipe, -1, Integer::sum);   // one fewer unsatisfied ingredient
                if (inDegree.get(recipe) == 0) {
                    // All ingredients for this recipe are now available!
                    producible.add(recipe);
                    available.add(recipe);
                    q.offer(recipe);                   // this recipe can now satisfy other recipes
                }
            }
        }
    }

    return producible;
}


// ---------- DRY RUN ----------
// recipes     = ["bread", "sandwich", "burger"]
// ingredients = [["flour","water"], ["bread","meat"], ["bread","lettuce"]]
// supplies    = ["flour", "water", "meat"]
//
// Note: "lettuce" is NOT in supplies, so "burger" cannot be made.
//
// Step 1: Build graph
//   inDegree = {"bread": 2, "sandwich": 2, "burger": 2}
//   dependents:
//     "flour"   -> ["bread"]
//     "water"   -> ["bread"]
//     "bread"   -> ["sandwich", "burger"]
//     "meat"    -> ["sandwich"]
//     "lettuce" -> ["burger"]
//
// Step 2: Initialize queue with supplies
//   queue = ["flour", "water", "meat"]
//   available = {"flour", "water", "meat"}
//
// Step 3: BFS processing
//
//   Pop "flour":
//     dependents["flour"] = ["bread"]
//     inDegree["bread"] = 2-1 = 1  (still needs "water")
//
//   Pop "water":
//     dependents["water"] = ["bread"]
//     inDegree["bread"] = 1-1 = 0  -> bread is producible!
//     producible = ["bread"], queue.offer("bread")
//
//   Pop "meat":
//     dependents["meat"] = ["sandwich"]
//     inDegree["sandwich"] = 2-1 = 1  (still needs "bread")
//
//   Pop "bread":
//     dependents["bread"] = ["sandwich", "burger"]
//     inDegree["sandwich"] = 1-1 = 0  -> sandwich is producible!
//     producible = ["bread", "sandwich"], queue.offer("sandwich")
//     inDegree["burger"] = 2-1 = 1  (still needs "lettuce")
//
//   Pop "sandwich":
//     dependents["sandwich"] = []  (nothing depends on sandwich)
//
//   Queue empty. Done.
//
// Result: ["bread", "sandwich"]
// "burger" stays at inDegree=1 because "lettuce" is never available.
//
// Time: O(V + E) where V = number of recipes + supplies, E = total ingredient references
// Space: O(V + E) for the graph
```

---

## 5. Signal Propagation Time (Network Delay Time, Dijkstra)

**Pattern:** Dijkstra's shortest path algorithm

**Key Insight:** We want the time for a signal starting at node k to reach ALL nodes.
This is the maximum among all shortest-path distances from k. If any node is unreachable, return -1.
Use Dijkstra because edges have non-negative weights.

```java
import java.util.*;

int networkDelayTime(int[][] times, int n, int k) {
    /*
    Given:
      - times: list of [u, v, w] directed edges (u->v with weight w)
      - n: number of nodes (labeled 1..n)
      - k: source node
    Return: minimum time for signal from k to reach ALL nodes, or -1 if impossible.

    Dijkstra's Algorithm:
      - Maintain a min-heap of (distance, node).
      - Greedily extract the closest unvisited node and relax its neighbors.
      - After processing, dist[v] = shortest distance from k to v.
      - Answer = max(dist[v]) for all v, or -1 if any node is unreachable.
    */

    // --- Build adjacency list ---
    // graph[u] = [(v, w), ...] for each directed edge u -> v with weight w
    List<List<int[]>> graph = new ArrayList<>();   // 1-indexed
    for (int i = 0; i <= n; i++) graph.add(new ArrayList<>());
    for (int[] t : times) {
        graph.get(t[0]).add(new int[]{t[1], t[2]});
    }

    // --- Dijkstra's algorithm ---
    int[] dist = new int[n + 1];                      // shortest distance from k to each node
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[k] = 0;                                      // distance to source is 0
    // min-heap: (distance, node)
    PriorityQueue<int[]> heap = new PriorityQueue<>((x, y) -> Integer.compare(x[0], y[0]));
    heap.offer(new int[]{0, k});
    Set<Integer> visited = new HashSet<>();           // nodes whose shortest distance is finalized

    while (!heap.isEmpty()) {
        int[] top = heap.poll();                      // extract node with smallest tentative distance
        int d = top[0], u = top[1];

        if (visited.contains(u))
            continue;                                 // already finalized this node, skip stale entry
        visited.add(u);                               // finalize this node's distance

        // Relax all outgoing edges from u
        for (int[] edge : graph.get(u)) {
            int v = edge[0], w = edge[1];
            int newDist = d + w;                      // candidate distance to v through u
            if (newDist < dist[v]) {
                dist[v] = newDist;                    // found a shorter path to v
                heap.offer(new int[]{newDist, v});    // add to heap for future processing
            }
        }
    }

    // --- Compute answer ---
    int maxDist = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == Integer.MAX_VALUE) return -1;  // unreachable node -> return -1
        maxDist = Math.max(maxDist, dist[i]);         // the last node to receive the signal
    }
    return maxDist;
}


// ---------- DRY RUN ----------
// times = [[2,1,1],[2,3,1],[3,4,1]], n=4, k=2
//
// Graph (adjacency list):
//   2 -> [(1, 1), (3, 1)]
//   3 -> [(4, 1)]
//
// Visualization:
//   2 --1--> 1
//   2 --1--> 3 --1--> 4
//
// Initialize:
//   dist = {1: inf, 2: 0, 3: inf, 4: inf}
//   heap = [(0, 2)]
//   visited = {}
//
// Iteration 1: pop (0, 2)
//   u=2 not in visited, add it. visited={2}
//   Relax edges from 2:
//     Edge 2->1, w=1: new_dist=0+1=1 < inf -> dist[1]=1, push (1,1)
//     Edge 2->3, w=1: new_dist=0+1=1 < inf -> dist[3]=1, push (1,3)
//   heap = [(1,1), (1,3)]
//   dist = {1:1, 2:0, 3:1, 4:inf}
//
// Iteration 2: pop (1, 1)
//   u=1 not in visited, add it. visited={2,1}
//   No outgoing edges from 1 -> nothing to relax
//   heap = [(1,3)]
//
// Iteration 3: pop (1, 3)
//   u=3 not in visited, add it. visited={2,1,3}
//   Relax edges from 3:
//     Edge 3->4, w=1: new_dist=1+1=2 < inf -> dist[4]=2, push (2,4)
//   heap = [(2,4)]
//   dist = {1:1, 2:0, 3:1, 4:2}
//
// Iteration 4: pop (2, 4)
//   u=4 not in visited, add it. visited={2,1,3,4}
//   No outgoing edges from 4.
//   heap = []
//
// All nodes visited.
// dist = {1:1, 2:0, 3:1, 4:2}
// max_dist = max(1, 0, 1, 2) = 2
// Return: 2
//
// Meaning: the signal reaches all nodes in 2 time units.
// The critical path is 2 -> 3 -> 4 (total weight 2).
//
// Time: O((V + E) log V) -- each edge relaxation does a heap push (O(log V))
// Space: O(V + E) for graph + heap + dist
```

---

## 6. Determine Reporting Relationships (Org Chart)

**Pattern:** Dynamic tree construction + ancestor queries

**Key Insight:** Build an org chart (tree) dynamically with add_manager and add_peer operations.
For is_manager(a, b), walk up from b using parent pointers and check if a is encountered.
add_peer(a, b) makes b a sibling of a (i.e., b's parent = a's parent).

```java
import java.util.*;

class OrgChart {
    /*
    Dynamic org chart supporting:
      - add_manager(manager, employee): make `manager` the direct boss of `employee`.
      - add_peer(existing, new_peer): make `new_peer` a peer/sibling of `existing`
        (i.e., new_peer gets the same manager as existing).
      - is_manager(a, b): return true if `a` is a (direct or indirect) manager of `b`.

    Internal representation:
      - parent[x] = direct manager of x (-1 if x is the root / has no manager).
    */

    // parent[node] = direct manager of node, or -1 if root/unknown
    public Map<Integer, Integer> parent = new HashMap<>();

    public void addManager(int manager, int employee) {
        /*
        Set `manager` as the direct boss of `employee`.
        Also ensures `manager` exists in the chart (with no parent if new).
        */
        // Make sure manager is in the chart
        if (!parent.containsKey(manager)) {
            parent.put(manager, -1);    // manager has no boss yet (could be root)
        }

        // Set employee's parent to manager
        parent.put(employee, manager);
    }

    public void addPeer(int existing, int newPeer) {
        /*
        Make `newPeer` a sibling of `existing`.
        This means newPeer gets the same manager as existing.
        */
        if (!parent.containsKey(existing)) {
            throw new RuntimeException("Node not in org chart");
        }

        // newPeer's parent = existing's parent (same boss)
        parent.put(newPeer, parent.get(existing));
    }

    public boolean isManager(int a, int b) {
        /*
        Return true if `a` is a direct or indirect manager of `b`.
        Walk up from `b` following parent pointers; if we encounter `a`, return true.
        If we reach -1 (root's parent) without finding `a`, return false.

        Note: a is NOT considered a manager of itself.
        */
        // start from b's direct manager
        int current = parent.getOrDefault(b, -1);
        while (current != -1) {
            if (current == a)
                return true;                   // found a in the chain above b
            current = parent.getOrDefault(current, -1);  // move up to next manager
        }
        return false;                          // reached root without finding a
    }
}


// ---------- DRY RUN ----------
// Build this org chart:
//
//       Alice          (CEO, root)
//      /     \
//    Bob     Carol
//    |
//   Dave
//
// And Eve is a peer of Bob (so Eve also reports to Alice).
//
// (Using integer IDs: Alice=0, Bob=1, Carol=2, Dave=3, Eve=4)
//
// Operations:
//   addManager(0, 1)   // Alice manages Bob
//   addManager(0, 2)   // Alice manages Carol
//   addManager(1, 3)   // Bob manages Dave
//   addPeer(1, 4)      // Eve is a peer of Bob
//
// Step 1: addManager(0, 1)
//   parent = {0: -1, 1: 0}
//
// Step 2: addManager(0, 2)
//   parent = {0: -1, 1: 0, 2: 0}
//
// Step 3: addManager(1, 3)
//   parent = {0: -1, 1: 0, 2: 0, 3: 1}
//
// Step 4: addPeer(1, 4)
//   Eve gets same parent as Bob -> parent[4] = parent[1] = 0
//   parent = {0: -1, 1: 0, 2: 0, 3: 1, 4: 0}
//
// Final tree:
//           Alice(0)
//        /   |    \
//    Bob(1) Carol(2) Eve(4)
//       |
//     Dave(3)
//
// Query 1: isManager(0, 3)?  (Is Alice a manager of Dave?)
//   Walk up from Dave:
//     current = parent[3] = 1   -> 1 != 0
//     current = parent[1] = 0   -> 0 == 0 -> return true!
//
// Query 2: isManager(1, 2)?  (Is Bob a manager of Carol?)
//   Walk up from Carol:
//     current = parent[2] = 0   -> 0 != 1
//     current = parent[0] = -1  -> reached root, return false.
//   Correct: Bob is not a manager of Carol.
//
// Query 3: isManager(0, 4)?  (Is Alice a manager of Eve?)
//   Walk up from Eve:
//     current = parent[4] = 0   -> 0 == 0 -> return true!
//   Correct: Alice is Eve's direct manager (since Eve is a peer of Bob).
//
// Query 4: isManager(3, 0)?  (Is Dave a manager of Alice?)
//   Walk up from Alice:
//     current = parent[0] = -1  -> reached root, return false.
//   Correct: Dave is below Alice, not above.
//
// Time per operation:
//   addManager: O(1)
//   addPeer: O(1)
//   isManager: O(h) where h = height of the tree (walk up from b to root)
// Space: O(n) for the parent map
```
