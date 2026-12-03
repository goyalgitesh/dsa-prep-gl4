# Google Interview Graph Problems: Pathfinding, BFS, Dijkstra, Union-Find

A curated set of real Google interview graph problems covering BFS, Dijkstra, multi-source BFS, and Union-Find. Each includes pattern identification, key insight, heavily commented code, and a visual dry run.

---

## Table of Contents

1. [Shortest Relationship Path (BFS)](#1-shortest-relationship-path-using-bfs)
2. [Shortest Distance Source to Target (Dijkstra)](#2-shortest-distance-from-source-to-target-dijkstra)
3. [Shortest Path Through Required Node](#3-shortest-path-that-must-pass-through-required-node)
4. [Minimize Maximum Height Along Grid Path](#4-minimize-maximum-height-along-grid-path)
5. [Find Minimum Threshold Enabling Grid Path](#5-find-minimum-threshold-enabling-grid-path)
6. [Compute Decayed Power Levels (Multi-source BFS)](#6-compute-decayed-power-levels-multi-source-bfs)
7. [Distance to Nearest Taxi (Multi-source BFS)](#7-compute-distance-to-nearest-taxi-in-grid)
8. [Earliest Fully Connected Time (Union-Find)](#8-find-earliest-fully-connected-time-union-find)
9. [Blood Relationship Check (Union-Find)](#9-determine-whether-two-nodes-are-related)
10. [Minimize Travel Time with Meeting Point](#10-minimize-travel-time-with-optional-meeting-point)

---

## 1. Shortest Relationship Path Using BFS

### Problem

Given a list of relationship pairs (undirected edges), find the shortest path (number of edges) between two people. Return -1 if no path exists.

```
Input:
  relationships = [("Alice","Bob"), ("Bob","Carol"), ("Carol","Dave"), ("Alice","Eve"), ("Eve","Dave")]
  source = "Alice", target = "Dave"

Output: 2   (Alice -> Eve -> Dave)
```

### Pattern: Unweighted Shortest Path = BFS

**Key Insight:** In an unweighted graph (all edges cost 1), BFS naturally discovers nodes in order of increasing distance. The first time BFS reaches a node, that is the shortest distance to it.

### Code

```cpp
#include <string>
#include <vector>
#include <queue>
#include <unordered_map>
#include <unordered_set>

int shortest_relationship_path(
    const std::vector<std::pair<std::string, std::string>>& relationships,
    const std::string& source,
    const std::string& target)
{
    // ---------------------------------------------------------------
    // STEP 1: Build adjacency list from relationship pairs.
    // Since the graph is undirected, each edge goes both ways.
    // unordered_map<string, vector<string>> replaces Python's defaultdict(list).
    // ---------------------------------------------------------------
    std::unordered_map<std::string, std::vector<std::string>> graph;
    for (const auto& [person_a, person_b] : relationships) {
        graph[person_a].push_back(person_b);  // A -> B
        graph[person_b].push_back(person_a);  // B -> A (undirected)
    }

    // ---------------------------------------------------------------
    // STEP 2: Edge case -- source IS the target.
    // Distance is 0, no BFS needed.
    // ---------------------------------------------------------------
    if (source == target) {
        return 0;
    }

    // ---------------------------------------------------------------
    // STEP 3: Initialize BFS.
    // - Queue stores (current_node, distance_from_source).
    // - visited set prevents revisiting nodes (which would cause
    //   infinite loops in cyclic graphs and waste work).
    // - We add source to visited BEFORE processing, not after.
    //   This is critical: if we mark visited only when dequeuing,
    //   the same node can be enqueued multiple times.
    // ---------------------------------------------------------------
    std::queue<std::pair<std::string, int>> bfs_queue;
    bfs_queue.push({source, 0});       // Start BFS from source at distance 0
    std::unordered_set<std::string> visited;
    visited.insert(source);            // Mark source visited immediately

    // ---------------------------------------------------------------
    // STEP 4: BFS loop.
    // Process nodes level by level. Each level = one more edge.
    // ---------------------------------------------------------------
    while (!bfs_queue.empty()) {
        auto [current_node, distance] = bfs_queue.front();  // FIFO = level-order
        bfs_queue.pop();

        // Explore all neighbors of current_node
        for (const auto& neighbor : graph[current_node]) {
            // If we found the target, return distance + 1
            // (one more edge from current_node to neighbor)
            if (neighbor == target) {
                return distance + 1;
            }

            // Only visit unvisited neighbors to avoid cycles
            if (visited.find(neighbor) == visited.end()) {
                visited.insert(neighbor);              // Mark visited NOW
                bfs_queue.push({neighbor, distance + 1});
            }
        }
    }

    // ---------------------------------------------------------------
    // STEP 5: If BFS exhausts all reachable nodes without finding
    // the target, the target is in a different connected component.
    // ---------------------------------------------------------------
    return -1;
}
```

### Dry Run

```
Input:
  relationships = [("Alice","Bob"), ("Bob","Carol"), ("Carol","Dave"),
                   ("Alice","Eve"), ("Eve","Dave")]
  source = "Alice", target = "Dave"

STEP 1: Build adjacency list
  graph = {
    "Alice": ["Bob", "Eve"],
    "Bob":   ["Alice", "Carol"],
    "Carol": ["Bob", "Dave"],
    "Eve":   ["Alice", "Dave"],
    "Dave":  ["Carol", "Eve"]
  }

STEP 3: Initialize BFS
  queue   = [("Alice", 0)]
  visited = {"Alice"}

STEP 4: BFS loop

  Iteration 1:
    Dequeue ("Alice", 0)
    Neighbors of Alice: ["Bob", "Eve"]
      - Bob: not target, not visited -> visited={"Alice","Bob"}, enqueue ("Bob",1)
      - Eve: not target, not visited -> visited={"Alice","Bob","Eve"}, enqueue ("Eve",1)
    queue = [("Bob",1), ("Eve",1)]

  Iteration 2:
    Dequeue ("Bob", 1)
    Neighbors of Bob: ["Alice", "Carol"]
      - Alice: not target, already visited -> skip
      - Carol: not target, not visited -> visited={..., "Carol"}, enqueue ("Carol",2)
    queue = [("Eve",1), ("Carol",2)]

  Iteration 3:
    Dequeue ("Eve", 1)
    Neighbors of Eve: ["Alice", "Dave"]
      - Alice: not target, already visited -> skip
      - Dave: IS the target! Return 1 + 1 = 2

  Result: 2  (path: Alice -> Eve -> Dave)
```

### Complexity
- **Time:** O(V + E) -- each node and edge visited at most once
- **Space:** O(V + E) -- adjacency list + visited set + queue

---

## 2. Shortest Distance from Source to Target (Dijkstra)

### Problem

Given a weighted directed graph, find the shortest distance from a source node to a target node. Return -1 if the target is unreachable.

```
Input:
  edges = [(0,1,4), (0,2,1), (2,1,2), (1,3,1), (2,3,5)]
  source = 0, target = 3
  (edge format: (from, to, weight))

Output: 4   (0 ->2 ->1 ->3, cost 1+2+1=4)
```

### Pattern: Weighted Shortest Path = Dijkstra

**Key Insight:** Dijkstra's algorithm uses a min-heap (priority queue) to always process the unvisited node with the smallest known distance. Once a node is popped from the heap, its shortest distance is finalized.

**Why not BFS?** BFS works for unweighted graphs. With varying weights, a node farther in "hops" might be closer in "weight." Dijkstra handles this correctly.

### Code

```cpp
#include <vector>
#include <queue>
#include <unordered_map>
#include <tuple>
#include <climits>

int dijkstra_shortest_distance(
    int n,
    const std::vector<std::tuple<int, int, int>>& edges,
    int source,
    int target)
{
    // ---------------------------------------------------------------
    // STEP 1: Build adjacency list.
    // Each entry: graph[u] = [(v, weight), ...] meaning edge u->v
    // with the given weight.
    // ---------------------------------------------------------------
    std::unordered_map<int, std::vector<std::pair<int, int>>> graph;
    for (const auto& [u, v, w] : edges) {
        graph[u].push_back({v, w});
        // If undirected, also add: graph[v].push_back({u, w});
    }

    // ---------------------------------------------------------------
    // STEP 2: Initialize distance array.
    // dist[i] = shortest known distance from source to node i.
    // Start with INT_MAX for all nodes except source (distance 0).
    // ---------------------------------------------------------------
    std::vector<int> dist(n, INT_MAX);
    dist[source] = 0;

    // ---------------------------------------------------------------
    // STEP 3: Initialize min-heap (priority queue).
    // Heap entries are (distance, node).
    // C++ priority_queue is a max-heap by default, so we use
    // greater<> to get a min-heap. This is exactly what Dijkstra
    // needs: always process the closest unfinalized node.
    // ---------------------------------------------------------------
    // min-heap of (distance_from_source, node)
    std::priority_queue<
        std::pair<int, int>,
        std::vector<std::pair<int, int>>,
        std::greater<>
    > min_heap;
    min_heap.push({0, source});

    // ---------------------------------------------------------------
    // STEP 4: Dijkstra's main loop.
    // Pop the node with smallest distance. If it's already been
    // finalized (we've seen a shorter path), skip it. Otherwise,
    // relax all its outgoing edges.
    // ---------------------------------------------------------------
    while (!min_heap.empty()) {
        // Pop the node closest to source that hasn't been finalized
        auto [current_dist, u] = min_heap.top();
        min_heap.pop();

        // IMPORTANT: Lazy deletion check.
        // If current_dist > dist[u], we already found a shorter path
        // to u, so this heap entry is stale. Skip it.
        // This avoids needing a decrease-key operation.
        if (current_dist > dist[u]) {
            continue;
        }

        // Early termination: if we just finalized the target, we're done.
        // No future node can offer a shorter path (all remaining heap
        // entries have distance >= current_dist).
        if (u == target) {
            return dist[target];
        }

        // Relax all outgoing edges from u
        for (const auto& [v, weight] : graph[u]) {
            // new_dist = distance to reach v via u
            int new_dist = current_dist + weight;

            // If this path to v is shorter than the best known, update
            if (new_dist < dist[v]) {
                dist[v] = new_dist;
                min_heap.push({new_dist, v});
            }
        }
    }

    // ---------------------------------------------------------------
    // STEP 5: If we exhaust the heap without reaching target, it's
    // unreachable from source.
    // ---------------------------------------------------------------
    return dist[target] == INT_MAX ? -1 : dist[target];
}
```

### Dry Run

```
Input:
  edges = [(0,1,4), (0,2,1), (2,1,2), (1,3,1), (2,3,5)]
  source = 0, target = 3

STEP 1: Adjacency list
  graph = {
    0: [(1,4), (2,1)],
    2: [(1,2), (3,5)],
    1: [(3,1)]
  }

STEP 2: dist = [0, inf, inf, inf]   (source=0 has distance 0)

STEP 3: min_heap = [(0, 0)]

STEP 4: Dijkstra loop

  --- Pop (0, 0) ---
    current_dist=0, u=0
    0 == dist[0]=0, so NOT stale
    u=0 != target=3, continue relaxing
    Edge 0->1 (w=4): new_dist = 0+4 = 4 < inf -> dist[1]=4, push (4,1)
    Edge 0->2 (w=1): new_dist = 0+1 = 1 < inf -> dist[2]=1, push (1,2)
    dist = [0, 4, 1, inf]
    min_heap = [(1,2), (4,1)]

  --- Pop (1, 2) ---
    current_dist=1, u=2
    1 == dist[2]=1, NOT stale
    u=2 != target=3, continue
    Edge 2->1 (w=2): new_dist = 1+2 = 3 < 4 -> dist[1]=3, push (3,1)
    Edge 2->3 (w=5): new_dist = 1+5 = 6 < inf -> dist[3]=6, push (6,3)
    dist = [0, 3, 1, 6]
    min_heap = [(3,1), (4,1), (6,3)]

  --- Pop (3, 1) ---
    current_dist=3, u=1
    3 == dist[1]=3, NOT stale
    u=1 != target=3, continue
    Edge 1->3 (w=1): new_dist = 3+1 = 4 < 6 -> dist[3]=4, push (4,3)
    dist = [0, 3, 1, 4]
    min_heap = [(4,1), (4,3), (6,3)]

  --- Pop (4, 1) ---
    current_dist=4, u=1
    4 > dist[1]=3 -> STALE, skip!

  --- Pop (4, 3) ---
    current_dist=4, u=3
    4 == dist[3]=4, NOT stale
    u=3 == target=3 -> FOUND! Return dist[3] = 4

  Result: 4  (path: 0 ->2 ->1 ->3, cost 1+2+1=4)
```

### Complexity
- **Time:** O((V + E) log V) -- each push/pop is O(log V), at most E pushes
- **Space:** O(V + E)

---

## 3. Shortest Path That Must Pass Through Required Node

### Problem

Given a weighted graph, find the shortest path from `source` to `target` that **must** pass through a required node `mid`.

```
Input:
  edges = [(0,1,2), (1,2,3), (0,2,10), (2,3,1), (1,3,8)]
  source = 0, mid = 2, target = 3

Output: 6  (0->1->2->3 = 2+3+1 = 6)
```

### Pattern: Two Dijkstras Chained

**Key Insight:** The shortest path from `source` to `target` through `mid` is simply:

```
answer = dist(source -> mid) + dist(mid -> target)
```

This decomposes into two independent shortest path problems. Run Dijkstra twice:
1. From `source` to find `dist(source -> mid)`
2. From `mid` to find `dist(mid -> target)`

### Code

```cpp
#include <vector>
#include <queue>
#include <unordered_map>
#include <tuple>
#include <climits>

std::vector<int> dijkstra_from(
    const std::unordered_map<int, std::vector<std::pair<int, int>>>& graph,
    int n,
    int start)
{
    /*
     * Standard Dijkstra from a single source.
     * Returns dist[] vector where dist[i] = shortest distance from start to i.
     *
     * This is a reusable building block -- many graph problems reduce to
     * running Dijkstra from different sources and combining results.
     */
    std::vector<int> dist(n, INT_MAX);
    dist[start] = 0;

    // min-heap of (distance, node)
    std::priority_queue<
        std::pair<int, int>,
        std::vector<std::pair<int, int>>,
        std::greater<>
    > heap;
    heap.push({0, start});

    while (!heap.empty()) {
        auto [d, u] = heap.top();
        heap.pop();

        // Stale entry check: skip if we already found a shorter path to u
        if (d > dist[u]) {
            continue;
        }

        if (graph.count(u)) {
            for (const auto& [v, w] : graph.at(u)) {
                int new_dist = d + w;
                if (new_dist < dist[v]) {
                    dist[v] = new_dist;
                    heap.push({new_dist, v});
                }
            }
        }
    }

    return dist;
}


int shortest_path_through_node(
    int n,
    const std::vector<std::tuple<int, int, int>>& edges,
    int source,
    int mid,
    int target)
{
    /*
     * Find shortest path from source to target that passes through mid.
     *
     * The key insight is that the optimal path decomposes as:
     *   source -> mid -> target
     * and each segment is independently a shortest path.
     *
     * Args:
     *     n: number of nodes
     *     edges: list of (u, v, weight) -- undirected
     *     source, mid, target: node indices
     *
     * Returns:
     *     int: shortest distance, or -1 if impossible
     */

    // ---------------------------------------------------------------
    // STEP 1: Build undirected adjacency list.
    // ---------------------------------------------------------------
    std::unordered_map<int, std::vector<std::pair<int, int>>> graph;
    for (const auto& [u, v, w] : edges) {
        graph[u].push_back({v, w});
        graph[v].push_back({u, w});  // Undirected
    }

    // ---------------------------------------------------------------
    // STEP 2: Run Dijkstra from source.
    // dist_from_source[i] = shortest distance from source to node i.
    // We specifically need dist_from_source[mid].
    // ---------------------------------------------------------------
    std::vector<int> dist_from_source = dijkstra_from(graph, n, source);

    // ---------------------------------------------------------------
    // STEP 3: Run Dijkstra from mid.
    // dist_from_mid[i] = shortest distance from mid to node i.
    // We specifically need dist_from_mid[target].
    // ---------------------------------------------------------------
    std::vector<int> dist_from_mid = dijkstra_from(graph, n, mid);

    // ---------------------------------------------------------------
    // STEP 4: Combine.
    // Total = shortest(source -> mid) + shortest(mid -> target)
    // If either segment is unreachable (INT_MAX), the whole path is impossible.
    // ---------------------------------------------------------------
    if (dist_from_source[mid] == INT_MAX || dist_from_mid[target] == INT_MAX) {
        return -1;
    }

    return dist_from_source[mid] + dist_from_mid[target];
}
```

### Dry Run

```
Input:
  edges = [(0,1,2), (1,2,3), (0,2,10), (2,3,1), (1,3,8)]
  source = 0, mid = 2, target = 3

STEP 1: Adjacency list (undirected)
  graph = {
    0: [(1,2), (2,10)],
    1: [(0,2), (2,3), (3,8)],
    2: [(1,3), (0,10), (3,1)],
    3: [(2,1), (1,8)]
  }

STEP 2: Dijkstra from source=0
  Initial: dist = [0, inf, inf, inf], heap = [(0,0)]

  Pop (0,0): relax 0->1 (2<inf, dist[1]=2), 0->2 (10<inf, dist[2]=10)
    dist = [0, 2, 10, inf], heap = [(2,1),(10,2)]

  Pop (2,1): relax 1->0 (4>0 skip), 1->2 (5<10, dist[2]=5), 1->3 (10<inf, dist[3]=10)
    dist = [0, 2, 5, 10], heap = [(5,2),(10,2),(10,3)]

  Pop (5,2): relax 2->1 (8>2 skip), 2->0 (15>0 skip), 2->3 (6<10, dist[3]=6)
    dist = [0, 2, 5, 6], heap = [(6,3),(10,2),(10,3)]

  Pop (6,3): no useful relaxations (all worse)
  Pop (10,2): stale (10>5), skip
  Pop (10,3): stale (10>6), skip

  dist_from_source = [0, 2, 5, 6]
  We need dist_from_source[mid=2] = 5

STEP 3: Dijkstra from mid=2
  Initial: dist = [inf, inf, 0, inf], heap = [(0,2)]

  Pop (0,2): relax 2->1 (3<inf), 2->0 (10<inf), 2->3 (1<inf)
    dist = [10, 3, 0, 1], heap = [(1,3),(3,1),(10,0)]

  Pop (1,3): relax 3->2 (2>0 skip), 3->1 (9>3 skip)
    dist = [10, 3, 0, 1]

  Pop (3,1): relax 1->0 (5<10), 1->2 (6>0 skip), 1->3 (11>1 skip)
    dist = [5, 3, 0, 1], heap = [(5,0),(10,0)]

  Pop (5,0): no useful relaxations
  Pop (10,0): stale (10>5), skip

  dist_from_mid = [5, 3, 0, 1]
  We need dist_from_mid[target=3] = 1

STEP 4: total = dist_from_source[2] + dist_from_mid[3] = 5 + 1 = 6

Result: 6  (path: 0->1->2->3, cost 2+3+1=6)
```

### Complexity
- **Time:** O((V + E) log V) -- two Dijkstras, each O((V+E) log V)
- **Space:** O(V + E)

---

## 4. Minimize Maximum Height Along Grid Path (Swim in Rising Water / Path With Min Effort)

### Problem

Given an NxM grid of heights, find a path from top-left (0,0) to bottom-right (N-1, M-1) moving in 4 directions, such that the **maximum height encountered along the path** is minimized.

This is the core idea behind:
- **Swim in Rising Water** (LeetCode 778)
- **Path With Minimum Effort** (LeetCode 1631)

```
Input: grid = [[0, 2],
               [1, 3]]

Output: 3  (path 0->2->3 or 0->1->3, both have max=3)
  Actually: path (0,0)->(1,0)->(1,1) has heights [0,1,3], max=3
            path (0,0)->(0,1)->(1,1) has heights [0,2,3], max=3
            Both give max=3.
```

### Pattern: Dijkstra on Grid with Modified Cost

**Key Insight:** This is Dijkstra where the "cost" of a path is not the sum of weights but the **maximum** weight along the path. The priority queue stores `(max_height_so_far, row, col)`.

Why this works:
- Dijkstra processes entries in order of increasing cost.
- Here "cost" = max height so far on the path to reach this cell.
- When we pop a cell, the max_height_so_far is the minimum possible maximum height to reach it (because all remaining queue entries have equal or higher max_height).

### Code

```cpp
#include <vector>
#include <queue>
#include <tuple>
#include <algorithm>
#include <climits>

int min_max_height_path(const std::vector<std::vector<int>>& grid) {
    /*
     * Find a path from (0,0) to (N-1,M-1) that minimizes the maximum
     * height encountered along the path.
     *
     * Uses modified Dijkstra where:
     * - Traditional Dijkstra: cost = sum of edge weights
     * - This problem:         cost = max of node heights along path
     *
     * Args:
     *     grid: 2D vector of non-negative integers (heights)
     *
     * Returns:
     *     int: the minimum possible maximum height along any path
     */
    int rows = grid.size(), cols = grid[0].size();

    // ---------------------------------------------------------------
    // STEP 1: Initialize distance (max-height) array.
    // dist[r][c] = minimum possible "max height so far" to reach (r,c).
    // ---------------------------------------------------------------
    std::vector<std::vector<int>> dist(rows, std::vector<int>(cols, INT_MAX));
    dist[0][0] = grid[0][0];  // Starting cell: max height = its own height

    // ---------------------------------------------------------------
    // STEP 2: Min-heap stores (max_height_so_far, row, col).
    // We start at (0,0) with max_height = grid[0][0].
    // The heap ensures we always expand the path with the smallest
    // "max height so far" first.
    // ---------------------------------------------------------------
    // min-heap of (max_height_so_far, row, col)
    std::priority_queue<
        std::tuple<int, int, int>,
        std::vector<std::tuple<int, int, int>>,
        std::greater<>
    > heap;
    heap.push({grid[0][0], 0, 0});

    // ---------------------------------------------------------------
    // STEP 3: 4-directional movement: up, down, left, right.
    // ---------------------------------------------------------------
    const int directions[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    // ---------------------------------------------------------------
    // STEP 4: Modified Dijkstra loop.
    // ---------------------------------------------------------------
    while (!heap.empty()) {
        auto [max_so_far, r, c] = heap.top();
        heap.pop();

        // Early termination: reached the destination!
        if (r == rows - 1 && c == cols - 1) {
            return max_so_far;
        }

        // Stale entry: we already found a path to (r,c) with a
        // smaller max height.
        if (max_so_far > dist[r][c]) {
            continue;
        }

        // Try all 4 directions
        for (const auto& dir : directions) {
            int nr = r + dir[0], nc = c + dir[1];

            // Bounds check
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                // KEY: The new max_height is the larger of:
                //   - max_so_far (max height on the path to reach (r,c))
                //   - grid[nr][nc] (height of the new cell)
                // This is the "Dijkstra with max instead of sum" insight.
                int new_max = std::max(max_so_far, grid[nr][nc]);

                // Only proceed if this gives a strictly better (lower)
                // max-height path to (nr, nc)
                if (new_max < dist[nr][nc]) {
                    dist[nr][nc] = new_max;
                    heap.push({new_max, nr, nc});
                }
            }
        }
    }

    // If destination unreachable (shouldn't happen for connected grids)
    return -1;
}
```

### Dry Run

```
Input: grid = [[0, 2],
               [1, 3]]

STEP 1: dist = [[0, inf],
                 [inf, inf]]

STEP 2: heap = [(0, 0, 0)]    # (max_height=0, row=0, col=0)

STEP 4: Modified Dijkstra

  --- Pop (0, 0, 0) ---
    max_so_far=0, at cell (0,0), grid value=0
    Not destination (0,0) != (1,1)
    0 == dist[0][0]=0, NOT stale

    Neighbors:
      Up    (-1,0): out of bounds
      Down  (1,0):  grid[1][0]=1, new_max = max(0, 1) = 1 < inf
                    dist[1][0]=1, push (1, 1, 0)
      Left  (0,-1): out of bounds
      Right (0,1):  grid[0][1]=2, new_max = max(0, 2) = 2 < inf
                    dist[0][1]=2, push (2, 0, 1)

    dist = [[0, 2],
            [1, inf]]
    heap = [(1, 1, 0), (2, 0, 1)]

  --- Pop (1, 1, 0) ---
    max_so_far=1, at cell (1,0), grid value=1
    Not destination (1,0) != (1,1)
    1 == dist[1][0]=1, NOT stale

    Neighbors:
      Up    (0,0):  new_max = max(1, 0) = 1 > dist[0][0]=0 -> skip
      Down  (2,0):  out of bounds
      Left  (1,-1): out of bounds
      Right (1,1):  grid[1][1]=3, new_max = max(1, 3) = 3 < inf
                    dist[1][1]=3, push (3, 1, 1)

    dist = [[0, 2],
            [1, 3]]
    heap = [(2, 0, 1), (3, 1, 1)]

  --- Pop (2, 0, 1) ---
    max_so_far=2, at cell (0,1), grid value=2
    Not destination
    2 == dist[0][1]=2, NOT stale

    Neighbors:
      Up    (-1,1): out of bounds
      Down  (1,1):  new_max = max(2, 3) = 3, 3 == dist[1][1]=3 -> NOT < 3, skip
      Left  (0,0):  new_max = max(2, 0) = 2 > dist[0][0]=0 -> skip
      Right (0,2):  out of bounds

    heap = [(3, 1, 1)]

  --- Pop (3, 1, 1) ---
    max_so_far=3, at cell (1,1)
    (1,1) IS the destination! Return 3.

  Result: 3

  Visual of optimal paths:
    [0] -> [1] -> [3]    max heights along path: 0, 1, 3 -> max = 3
    [0] -> [2] -> [3]    max heights along path: 0, 2, 3 -> max = 3
    Both paths have the same max of 3.
```

### Why PQ Stores (max_so_far, row, col)

The priority queue entry `(max_so_far, row, col)` captures the full cost metric for reaching `(row, col)`. Unlike standard Dijkstra where cost is cumulative sum, here cost is the running maximum. When we pop the smallest `max_so_far`, we know no other path to that cell can have a smaller maximum, because all remaining entries in the heap have `max_so_far >= current`.

### Complexity
- **Time:** O(N * M * log(N * M)) -- each cell pushed to heap at most once per improvement
- **Space:** O(N * M)

---

## 5. Find Minimum Threshold Enabling Grid Path

### Problem

Given a grid of heights, find the **minimum value T** such that there exists a path from (0,0) to (N-1,M-1) using only cells with height <= T.

This is the same core problem as #4 stated differently. The answer is the minimum T (threshold) that "unlocks" a valid path.

### Approach A: Dijkstra (Same as Problem 4)

The answer from Problem 4 directly gives us the minimum threshold T. The minimum possible maximum height along any path IS the minimum T.

```cpp
// This is literally the same as min_max_height_path from Problem 4.
// The minimum threshold T = minimum possible max height along any path.
int min_threshold_dijkstra(const std::vector<std::vector<int>>& grid) {
    return min_max_height_path(grid);  // Reuse Problem 4's solution
}
```

### Approach B: Binary Search + BFS

**Key Insight:** There is a monotonic property: if a path exists with threshold T, then a path also exists for any threshold T' > T. This means we can binary search on T and verify with BFS.

```cpp
#include <vector>
#include <queue>
#include <algorithm>

int min_threshold_binary_search(const std::vector<std::vector<int>>& grid) {
    /*
     * Find minimum threshold T such that a path exists from (0,0) to
     * (N-1, M-1) using only cells with height <= T.
     *
     * Uses binary search on T + BFS to verify feasibility.
     *
     * Why binary search works:
     * - If threshold T works (path exists), then T+1 also works.
     * - If threshold T fails, then T-1 also fails.
     * - This monotonic property lets us binary search.
     */
    int rows = grid.size(), cols = grid[0].size();
    const int directions[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    // ---------------------------------------------------------------
    // Helper: Can we reach (rows-1, cols-1) from (0,0) using only
    // cells with height <= threshold?
    // Standard BFS: only enqueue cells with grid value <= threshold.
    // ---------------------------------------------------------------
    auto can_reach = [&](int threshold) -> bool {
        // The start and end cells themselves must be <= threshold
        if (grid[0][0] > threshold || grid[rows - 1][cols - 1] > threshold) {
            return false;
        }

        std::vector<std::vector<bool>> visited(rows, std::vector<bool>(cols, false));
        visited[0][0] = true;
        std::queue<std::pair<int, int>> bfs_queue;
        bfs_queue.push({0, 0});

        while (!bfs_queue.empty()) {
            auto [r, c] = bfs_queue.front();
            bfs_queue.pop();

            // Reached destination!
            if (r == rows - 1 && c == cols - 1) {
                return true;
            }

            for (const auto& dir : directions) {
                int nr = r + dir[0], nc = c + dir[1];
                // Bounds check + height check + visited check
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                        && !visited[nr][nc]
                        && grid[nr][nc] <= threshold) {
                    visited[nr][nc] = true;
                    bfs_queue.push({nr, nc});
                }
            }
        }

        return false;
    };

    // ---------------------------------------------------------------
    // Binary search on threshold T.
    // lo = minimum possible threshold (must include start cell)
    // hi = maximum possible threshold (max value in entire grid)
    // We want the smallest T where can_reach(T) is True.
    // ---------------------------------------------------------------
    // Collect tight bounds
    int lo = std::max(grid[0][0], grid[rows - 1][cols - 1]);  // Must include start & end
    int hi = 0;
    for (const auto& row : grid) {
        hi = std::max(hi, *std::max_element(row.begin(), row.end()));  // Worst case: need the max
    }

    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;

        if (can_reach(mid)) {
            // mid works, but maybe something smaller also works
            hi = mid;
        } else {
            // mid doesn't work, need a higher threshold
            lo = mid + 1;
        }
    }

    return lo;
}
```

### Dry Run (Binary Search + BFS)

```
Input: grid = [[0, 2],
               [1, 3]]

lo = max(grid[0][0], grid[1][1]) = max(0, 3) = 3
hi = max of all values = 3

lo == hi == 3, loop doesn't execute.
Return 3.

(This is a trivial case because the destination cell has the max value.)

Let's try a more interesting example:

Input: grid = [[0, 3],
               [2, 1]]

lo = max(grid[0][0]=0, grid[1][1]=1) = 1
hi = 3

Iteration 1: mid = (1+3)//2 = 2
  can_reach(2)?
    Start at (0,0), height=0 <= 2: OK
    BFS from (0,0):
      Neighbors: (1,0) height=2 <= 2 -> enqueue, (0,1) height=3 > 2 -> skip
    Process (1,0):
      Neighbors: (0,0) visited, (1,1) height=1 <= 2 -> enqueue
    Process (1,1): destination reached! Return True.
  can_reach(2) = True -> hi = 2

  lo=1, hi=2

Iteration 2: mid = (1+2)//2 = 1
  can_reach(1)?
    Start at (0,0), height=0 <= 1: OK
    BFS from (0,0):
      Neighbors: (1,0) height=2 > 1 -> skip, (0,1) height=3 > 1 -> skip
    Queue empty, destination not reached. Return False.
  can_reach(1) = False -> lo = 2

  lo=2, hi=2 -> loop ends.
  Return 2.

Result: 2 (path (0,0)->(1,0)->(1,1), heights [0,2,1], max=2)
```

### Comparison of Approaches

| Aspect | Dijkstra (Approach A) | Binary Search + BFS (Approach B) |
|---|---|---|
| Time | O(NM log(NM)) | O(NM * log(max_val)) |
| Space | O(NM) | O(NM) |
| When to prefer | Continuous weights, direct | Discrete thresholds, conceptually clear |
| Code complexity | Slightly simpler | Two separate pieces |

### Complexity
- **Dijkstra:** O(N * M * log(N * M))
- **Binary Search + BFS:** O(N * M * log(max_value))

---

## 6. Compute Decayed Power Levels (Multi-source BFS)

### Problem

Given a grid and multiple torch positions, each torch emits power = 16. Power decays by 1 per unit distance (Manhattan/BFS distance). Each cell's final power level is the **maximum** power it receives from any torch. Cells beyond distance 16 from all torches have power 0.

```
Input:
  grid = 5x5, torches at (0,0) and (4,4)
  power_at_cell = max over all torches of: max(0, 16 - dist(cell, torch))

Output: 2D grid of power levels
```

### Pattern: Multi-source BFS

**Key Insight:** Instead of running BFS from each torch separately (which is O(T * N * M) for T torches), we start BFS from ALL torches simultaneously. All torch positions are enqueued at distance 0. BFS then expands outward level by level. Since BFS visits in order of increasing distance, the first time a cell is reached, it's from the closest torch.

But we need the MAX power from any torch, and all torches have the same base power (16). Since power = 16 - distance, the max power comes from the nearest torch. Multi-source BFS gives us the distance to the nearest torch, which gives the max power.

### Code

```cpp
#include <vector>
#include <queue>
#include <tuple>
#include <algorithm>

std::vector<std::vector<int>> compute_power_levels(
    int rows,
    int cols,
    const std::vector<std::pair<int, int>>& torches,
    int base_power = 16)
{
    /*
     * Compute decayed power levels for a grid with multiple torches.
     *
     * Each torch has base power 16. Power at any cell = max(0, 16 - distance),
     * where distance = BFS distance to the nearest torch.
     *
     * Multi-source BFS trick:
     * - Enqueue ALL torch positions at distance 0 simultaneously.
     * - BFS naturally finds the nearest torch for each cell.
     * - This is O(N*M) regardless of number of torches.
     *
     * Args:
     *     rows, cols: grid dimensions
     *     torches: list of (row, col) positions of torches
     *     base_power: base power of each torch (default 16)
     *
     * Returns:
     *     2D vector of power levels
     */

    // ---------------------------------------------------------------
    // STEP 1: Initialize distance grid.
    // dist[r][c] = BFS distance to the nearest torch.
    // -1 means "not yet visited."
    // ---------------------------------------------------------------
    std::vector<std::vector<int>> dist(rows, std::vector<int>(cols, -1));

    // ---------------------------------------------------------------
    // STEP 2: Initialize BFS queue with ALL torch positions.
    // This is the "multi-source" part: all sources start at distance 0.
    // It's as if we added a virtual super-source connected to all
    // torches with 0-weight edges, then ran BFS from the super-source.
    // ---------------------------------------------------------------
    std::queue<std::tuple<int, int, int>> bfs_queue;  // (row, col, distance)
    for (const auto& [r, c] : torches) {
        dist[r][c] = 0;              // Each torch is distance 0 from itself
        bfs_queue.push({r, c, 0});   // (row, col, distance)
    }

    // ---------------------------------------------------------------
    // STEP 3: BFS expansion.
    // Process cells level by level (distance 0, then 1, then 2, ...).
    // Each cell is visited exactly once (the first visit = shortest dist).
    // We stop expanding once distance exceeds base_power (power would be 0).
    // ---------------------------------------------------------------
    const int directions[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    while (!bfs_queue.empty()) {
        auto [r, c, d] = bfs_queue.front();
        bfs_queue.pop();

        // No point expanding beyond base_power distance
        // (power would be 0 or negative)
        if (d >= base_power) {
            continue;
        }

        for (const auto& dir : directions) {
            int nr = r + dir[0], nc = c + dir[1];

            // Bounds check + unvisited check
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                    && dist[nr][nc] == -1) {
                dist[nr][nc] = d + 1;
                bfs_queue.push({nr, nc, d + 1});
            }
        }
    }

    // ---------------------------------------------------------------
    // STEP 4: Convert distances to power levels.
    // power = max(0, base_power - distance)
    // Cells never reached (dist=-1) are beyond all torches -> power 0.
    // ---------------------------------------------------------------
    std::vector<std::vector<int>> power(rows, std::vector<int>(cols, 0));
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) {
            if (dist[r][c] != -1) {
                power[r][c] = std::max(0, base_power - dist[r][c]);
            }
            // else: remains 0
        }
    }

    return power;
}
```

### Dry Run

```
Input: 4x4 grid, torches at (0,0) and (3,3), base_power = 4 (using 4 for compact display)

STEP 1: dist = [[-1,-1,-1,-1],
                 [-1,-1,-1,-1],
                 [-1,-1,-1,-1],
                 [-1,-1,-1,-1]]

STEP 2: Enqueue both torches
  dist[0][0] = 0, dist[3][3] = 0
  queue = [(0,0,0), (3,3,0)]
  dist = [[ 0,-1,-1,-1],
          [-1,-1,-1,-1],
          [-1,-1,-1,-1],
          [-1,-1,-1, 0]]

STEP 3: BFS expansion

  --- Level 0 (processing distance-0 cells) ---

  Pop (0,0,0): d=0 < 4, expand
    (1,0): unvisited -> dist=1, enqueue
    (0,1): unvisited -> dist=1, enqueue
  Pop (3,3,0): d=0 < 4, expand
    (2,3): unvisited -> dist=1, enqueue
    (3,2): unvisited -> dist=1, enqueue

  dist = [[ 0, 1,-1,-1],
          [ 1,-1,-1,-1],
          [-1,-1,-1, 1],
          [-1,-1, 1, 0]]
  queue = [(1,0,1),(0,1,1),(2,3,1),(3,2,1)]

  --- Level 1 (processing distance-1 cells) ---

  Pop (1,0,1): expand
    (0,0): visited, skip
    (2,0): unvisited -> dist=2, enqueue
    (1,1): unvisited -> dist=2, enqueue
  Pop (0,1,1): expand
    (0,0): visited, skip
    (0,2): unvisited -> dist=2, enqueue
    (1,1): visited, skip
  Pop (2,3,1): expand
    (1,3): unvisited -> dist=2, enqueue
    (3,3): visited, skip
    (2,2): unvisited -> dist=2, enqueue
  Pop (3,2,1): expand
    (3,1): unvisited -> dist=2, enqueue
    (3,3): visited, skip
    (2,2): visited, skip

  dist = [[ 0, 1, 2,-1],
          [ 1, 2,-1, 2],
          [ 2,-1, 2, 1],
          [-1, 2, 1, 0]]
  queue = [(2,0,2),(1,1,2),(0,2,2),(1,3,2),(2,2,2),(3,1,2)]

  --- Level 2 (processing distance-2 cells) ---

  Pop (2,0,2): expand -> (3,0) dist=3, (2,1) dist=3
  Pop (1,1,2): expand -> (1,2) dist=3
  Pop (0,2,2): expand -> (0,3) dist=3
  Pop (1,3,2): expand -> (1,2) visited
  Pop (2,2,2): expand -> (2,1) visited (already set to 3 by (2,0))
  Pop (3,1,2): expand -> (3,0) visited

  dist = [[ 0, 1, 2, 3],
          [ 1, 2, 3, 2],
          [ 2, 3, 2, 1],
          [ 3, 2, 1, 0]]

  --- Level 3 (processing distance-3 cells) ---
  All neighbors of distance-3 cells are already visited. Nothing new.
  d=3 < 4, so we still process them, but no new cells found.

STEP 4: Convert to power (base=4)
  power[r][c] = max(0, 4 - dist[r][c])

  power = [[4, 3, 2, 1],
           [3, 2, 1, 2],
           [2, 1, 2, 3],
           [1, 2, 3, 4]]

  Notice: cell (1,3) has dist=2 from torch (3,3), power=2.
          cell (1,0) has dist=1 from torch (0,0), power=3.
          cell (2,2) has dist=2 (equidistant from both torches), power=2.
```

### Complexity
- **Time:** O(N * M) -- every cell visited exactly once by BFS
- **Space:** O(N * M) -- distance grid + queue

---

## 7. Compute Distance to Nearest Taxi in Grid

### Problem

Given a grid where `grid[r][c] = 1` indicates a taxi, compute for every cell the BFS distance to the nearest taxi.

```
Input:
  grid = [[0, 0, 0],
          [0, 1, 0],
          [0, 0, 1]]
  (Taxis at (1,1) and (2,2))

Output:
  dist = [[2, 1, 2],
          [1, 0, 1],
          [2, 1, 0]]
```

### Pattern: Multi-source BFS (Same as Problem 6)

**Key Insight:** This is identical to Problem 6 but without the power decay. We just want raw distances. Multi-source BFS from all taxi positions gives each cell's distance to the nearest taxi in one pass.

This is also the approach for **01 Matrix** (LeetCode 542).

### Code

```cpp
#include <vector>
#include <queue>

std::vector<std::vector<int>> nearest_taxi_distances(
    const std::vector<std::vector<int>>& grid)
{
    /*
     * For each cell, compute BFS distance to the nearest taxi (grid value 1).
     *
     * Multi-source BFS: start from all taxis simultaneously.
     * BFS guarantees the first time a cell is reached, it's via the shortest path.
     *
     * Args:
     *     grid: 2D vector where 1 = taxi, 0 = empty
     *
     * Returns:
     *     2D vector of distances to nearest taxi (-1 if no taxi reachable)
     */
    int rows = grid.size(), cols = grid[0].size();

    // ---------------------------------------------------------------
    // STEP 1: Initialize distance grid.
    // Taxis start at distance 0. Everything else starts at -1 (unvisited).
    // ---------------------------------------------------------------
    std::vector<std::vector<int>> dist(rows, std::vector<int>(cols, -1));
    std::queue<std::pair<int, int>> bfs_queue;

    // ---------------------------------------------------------------
    // STEP 2: Enqueue ALL taxi positions as BFS sources at distance 0.
    // This is the multi-source BFS setup.
    // ---------------------------------------------------------------
    for (int r = 0; r < rows; ++r) {
        for (int c = 0; c < cols; ++c) {
            if (grid[r][c] == 1) {
                dist[r][c] = 0;
                bfs_queue.push({r, c});
            }
        }
    }

    // ---------------------------------------------------------------
    // STEP 3: BFS expansion from all taxis simultaneously.
    // Each cell is visited exactly once. The first visit provides
    // the distance to the nearest taxi.
    // ---------------------------------------------------------------
    const int directions[4][2] = {{-1, 0}, {1, 0}, {0, -1}, {0, 1}};

    while (!bfs_queue.empty()) {
        auto [r, c] = bfs_queue.front();
        bfs_queue.pop();

        for (const auto& dir : directions) {
            int nr = r + dir[0], nc = c + dir[1];

            // If in bounds AND not yet visited
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                    && dist[nr][nc] == -1) {
                // Distance = one more than the cell we came from
                dist[nr][nc] = dist[r][c] + 1;
                bfs_queue.push({nr, nc});
            }
        }
    }

    return dist;
}
```

### Dry Run

```
Input:
  grid = [[0, 0, 0],
          [0, 1, 0],
          [0, 0, 1]]

STEP 1-2: Find taxis and initialize
  Taxis at: (1,1) and (2,2)
  dist = [[-1,-1,-1],
          [-1, 0,-1],
          [-1,-1, 0]]
  queue = [(1,1), (2,2)]

STEP 3: BFS expansion

  === Processing Level 0 (taxis themselves) ===

  Pop (1,1): dist[1][1] = 0
    Up    (0,1): dist=-1 -> set dist[0][1] = 0+1 = 1, enqueue
    Down  (2,1): dist=-1 -> set dist[2][1] = 0+1 = 1, enqueue
    Left  (1,0): dist=-1 -> set dist[1][0] = 0+1 = 1, enqueue
    Right (1,2): dist=-1 -> set dist[1][2] = 0+1 = 1, enqueue

  Pop (2,2): dist[2][2] = 0
    Up    (1,2): dist=1 -> already visited, skip
    Down  (3,2): out of bounds
    Left  (2,1): dist=1 -> already visited, skip
    Right (2,3): out of bounds

  dist = [[-1, 1,-1],
          [ 1, 0, 1],
          [-1, 1, 0]]
  queue = [(0,1), (2,1), (1,0), (1,2)]

  === Processing Level 1 ===

  Pop (0,1): dist[0][1] = 1
    Up    (-1,1): out of bounds
    Down  (1,1):  visited, skip
    Left  (0,0):  dist=-1 -> set dist[0][0] = 1+1 = 2, enqueue
    Right (0,2):  dist=-1 -> set dist[0][2] = 1+1 = 2, enqueue

  Pop (2,1): dist[2][1] = 1
    Up    (1,1):  visited, skip
    Down  (3,1):  out of bounds
    Left  (2,0):  dist=-1 -> set dist[2][0] = 1+1 = 2, enqueue
    Right (2,2):  visited, skip

  Pop (1,0): dist[1][0] = 1
    Up    (0,0):  dist=2 -> already visited, skip
    Down  (2,0):  dist=2 -> already visited, skip
    Left  (1,-1): out of bounds
    Right (1,1):  visited, skip

  Pop (1,2): dist[1][2] = 1
    Up    (0,2):  dist=2 -> already visited, skip
    Down  (2,2):  visited, skip
    Left  (1,1):  visited, skip
    Right (1,3):  out of bounds

  dist = [[2, 1, 2],
          [1, 0, 1],
          [2, 1, 0]]
  queue = [(0,0), (0,2), (2,0)]

  === Processing Level 2 ===
  All neighbors of these cells are already visited. Nothing new.

Final dist = [[2, 1, 2],
              [1, 0, 1],
              [2, 1, 0]]

Result matches expected output.
```

### Complexity
- **Time:** O(N * M) -- each cell visited exactly once
- **Space:** O(N * M) -- distance grid + queue

---

## 8. Find Earliest Fully Connected Time (Union-Find)

### Problem

Given friendship event logs with timestamps, each being FRIEND or UNFRIEND, find the earliest time at which all N people are in one connected component (all directly or indirectly friends).

```
Input:
  n = 4  (people: 0, 1, 2, 3)
  logs = [
    (1, "FRIEND",   0, 1),   # time 1: 0 and 1 become friends
    (2, "FRIEND",   1, 2),   # time 2: 1 and 2 become friends
    (3, "FRIEND",   2, 3),   # time 3: 2 and 3 become friends  -> fully connected!
    (4, "UNFRIEND", 1, 2),   # time 4: 1 and 2 unfriend
    (5, "FRIEND",   0, 3),   # time 5: 0 and 3 become friends  -> fully connected again!
  ]

Output: 3  (first time all 4 people are connected)
```

### Pattern: Union-Find with Rebuild for UNFRIEND

**Key Insight:**
- **FRIEND** operations map perfectly to Union-Find: union the two people.
- **UNFRIEND** is problematic because Union-Find doesn't support disconnect/split. There is no efficient way to "undo" a union.
- **Solution for UNFRIEND:** When we encounter UNFRIEND, we rebuild the Union-Find from scratch using only the active friendships at that point. We maintain a set of active edges.

### Code

```cpp
#include <vector>
#include <string>
#include <set>
#include <tuple>
#include <algorithm>

class UnionFind {
    /*
     * Union-Find (Disjoint Set Union) with path compression and union by rank.
     *
     * Two key optimizations:
     * 1. Path compression: When finding root, make all nodes on the path
     *    point directly to root. This flattens the tree.
     * 2. Union by rank: Always attach shorter tree under taller tree's root.
     *    This keeps trees shallow.
     *
     * With both optimizations: nearly O(1) amortized per operation
     * (technically O(alpha(n)) where alpha is inverse Ackermann).
     */
public:
    std::vector<int> parent;  // parent[i] = i means i is a root
    std::vector<int> rank_;   // rank_[i] = upper bound on height of subtree rooted at i
    int num_components;       // number of distinct connected components

    /*
     * Initialize n elements, each in its own set.
     */
    UnionFind(int n) : parent(n), rank_(n, 0), num_components(n) {
        for (int i = 0; i < n; ++i) {
            parent[i] = i;  // Each element is its own parent
        }
    }

    /*
     * Find the root (representative) of x's set.
     *
     * Path compression: As we walk up to the root, we set each
     * node's parent directly to the root. This means future find()
     * calls on these nodes are O(1).
     *
     * Before: x -> a -> b -> root
     * After:  x -> root, a -> root, b -> root
     */
    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]);  // Recursion + compression
        }
        return parent[x];
    }

    /*
     * Merge the sets containing x and y.
     *
     * Union by rank: Attach the shorter tree under the taller one.
     * Only increase rank when both trees have equal rank.
     *
     * Returns true if x and y were in different sets (merge happened).
     * Returns false if they were already in the same set.
     */
    bool unite(int x, int y) {
        int root_x = find(x);
        int root_y = find(y);

        // Already in the same set -- no merge needed
        if (root_x == root_y) {
            return false;
        }

        // Union by rank: shorter tree goes under taller tree
        if (rank_[root_x] < rank_[root_y]) {
            parent[root_x] = root_y;
        } else if (rank_[root_x] > rank_[root_y]) {
            parent[root_y] = root_x;
        } else {
            // Same rank: pick one as root, increment its rank
            parent[root_y] = root_x;
            rank_[root_x] += 1;
        }

        // One fewer component after successful merge
        num_components -= 1;
        return true;
    }

    /* Check if all elements are in a single component. */
    bool is_fully_connected() const {
        return num_components == 1;
    }
};


int earliest_fully_connected_time(
    int n,
    std::vector<std::tuple<int, std::string, int, int>>& logs)
{
    /*
     * Find the earliest time at which all n people are fully connected.
     *
     * Processes logs in time order. For FRIEND events, we union the two
     * people. For UNFRIEND events, we must rebuild because Union-Find
     * doesn't support disconnection.
     *
     * Args:
     *     n: number of people (0 to n-1)
     *     logs: list of (time, action, person_a, person_b)
     *           action is "FRIEND" or "UNFRIEND"
     *
     * Returns:
     *     int: earliest timestamp when all n people are connected, or -1
     */

    // ---------------------------------------------------------------
    // STEP 1: Sort logs by time (they might not be in order).
    // ---------------------------------------------------------------
    std::sort(logs.begin(), logs.end(), [](const auto& a, const auto& b) {
        return std::get<0>(a) < std::get<0>(b);
    });

    // ---------------------------------------------------------------
    // STEP 2: Maintain a set of active friendships.
    // This lets us rebuild Union-Find after UNFRIEND events.
    // We use set<pair<int,int>> with the convention min < max so
    // {0,1} and {1,0} map to the same edge.
    // ---------------------------------------------------------------
    std::set<std::pair<int, int>> active_friendships;

    // ---------------------------------------------------------------
    // STEP 3: Initialize Union-Find.
    // ---------------------------------------------------------------
    UnionFind uf(n);

    // ---------------------------------------------------------------
    // STEP 4: Process each log event.
    // ---------------------------------------------------------------
    for (auto& [time, action, a, b] : logs) {
        // Normalize edge so first < second
        auto edge = std::make_pair(std::min(a, b), std::max(a, b));

        if (action == "FRIEND") {
            // Add this friendship to active set
            active_friendships.insert(edge);
            // Union the two people in the current Union-Find
            uf.unite(a, b);

        } else if (action == "UNFRIEND") {
            // Remove this friendship from active set
            active_friendships.erase(edge);

            // REBUILD: Union-Find doesn't support disconnect.
            // We must create a fresh Union-Find and replay all
            // currently active friendships.
            uf = UnionFind(n);
            for (const auto& [u, v] : active_friendships) {
                uf.unite(u, v);
            }
        }

        // After processing this event, check if fully connected
        if (uf.is_fully_connected()) {
            return time;
        }
    }

    // ---------------------------------------------------------------
    // STEP 5: Never fully connected.
    // ---------------------------------------------------------------
    return -1;
}
```

### Dry Run

```
Input:
  n = 4
  logs = [
    (1, "FRIEND",   0, 1),
    (2, "FRIEND",   1, 2),
    (3, "FRIEND",   2, 3),
    (4, "UNFRIEND", 1, 2),
    (5, "FRIEND",   0, 3),
  ]

STEP 1: Already sorted by time.

STEP 2: active_friendships = {}

STEP 3: uf = UnionFind(4)
  parent = [0, 1, 2, 3], rank = [0, 0, 0, 0], components = 4

STEP 4: Process events

  --- Event (1, "FRIEND", 0, 1) ---
    active_friendships = {{0,1}}
    uf.union(0, 1):
      find(0)=0, find(1)=1, different roots
      Same rank -> parent[1]=0, rank[0]=1, components=3
      parent = [0, 0, 2, 3], rank = [1, 0, 0, 0]
    components=3 != 1, not fully connected

  --- Event (2, "FRIEND", 1, 2) ---
    active_friendships = {{0,1}, {1,2}}
    uf.union(1, 2):
      find(1): parent[1]=0, find(0)=0 -> root=0. Path compression: parent[1]=0 (already)
      find(2)=2, different roots (0 != 2)
      rank[0]=1 > rank[2]=0 -> parent[2]=0, components=2
      parent = [0, 0, 0, 3], rank = [1, 0, 0, 0]
    components=2, not fully connected

  --- Event (3, "FRIEND", 2, 3) ---
    active_friendships = {{0,1}, {1,2}, {2,3}}
    uf.union(2, 3):
      find(2): parent[2]=0, find(0)=0 -> root=0
      find(3)=3, different roots (0 != 3)
      rank[0]=1 > rank[3]=0 -> parent[3]=0, components=1
      parent = [0, 0, 0, 0], rank = [1, 0, 0, 0]
    components=1 -> FULLY CONNECTED! Return time=3.

Result: 3

(Events at time 4 and 5 are not even processed because we already found the answer.)
```

### Dry Run Continued (What If We Needed to Process UNFRIEND)

```
Suppose the question asked for ALL times when the graph is fully connected.
Let's continue processing:

  --- Event (4, "UNFRIEND", 1, 2) ---
    active_friendships = {{0,1}, {2,3}}   (removed {1,2})
    REBUILD Union-Find from scratch:
      uf = UnionFind(4): parent=[0,1,2,3], components=4
      Process edge {0,1}: union(0,1) -> parent=[0,0,2,3], components=3
      Process edge {2,3}: union(2,3) -> parent=[0,0,2,2], components=2
    components=2, NOT fully connected
    State: {0,1} are connected, {2,3} are connected, but the two groups are separate.

  --- Event (5, "FRIEND", 0, 3) ---
    active_friendships = {{0,1}, {2,3}, {0,3}}
    uf.union(0, 3):
      find(0)=0, find(3): parent[3]=2, find(2)=2 -> root=2
      rank[0]=1 > rank[2]=0 -> parent[2]=0, components=1
      parent = [0, 0, 0, 2]  (3->2->0)
    components=1 -> FULLY CONNECTED again at time 5.
```

### Complexity
- **Time:** O(E * alpha(N)) for FRIEND-only events; O(E * F * alpha(N)) in worst case with UNFRIEND, where F = number of active friendships at time of UNFRIEND
- **Space:** O(N + E) -- Union-Find + active friendship set

---

## 9. Determine Whether Two Nodes Are Related (Blood Relationship)

### Problem

Given parent-child pairs, determine whether two people are related (in the same family tree / connected component). Two people are related if there exists any path of parent-child relationships connecting them (the relationship is undirected: parent knows child and child knows parent).

```
Input:
  pairs = [("Alice","Bob"), ("Bob","Carol"), ("Dave","Eve")]
  query: Are "Alice" and "Carol" related? -> True  (Alice-Bob-Carol)
  query: Are "Alice" and "Dave" related? -> False  (different families)
```

### Pattern: Union-Find for Connected Components

**Key Insight:** Parent-child relationships form an undirected graph (if A is B's parent, they're in the same family). "Are X and Y related?" is equivalent to "Are X and Y in the same connected component?" This is exactly what Union-Find answers in nearly O(1) per query.

### Code

```cpp
#include <string>
#include <vector>
#include <unordered_map>

class UnionFindMap {
    /*
     * Union-Find using a hash map instead of an array.
     * This supports arbitrary labels (strings, not just integers).
     *
     * Same optimizations: path compression + union by rank.
     */
public:
    std::unordered_map<std::string, std::string> parent;  // Maps element -> its parent
    std::unordered_map<std::string, int> rank_;            // Maps element -> its rank

    /*
     * Lazily create a new singleton set for x if it doesn't exist.
     * This avoids needing to know all elements upfront.
     */
    void ensure_exists(const std::string& x) {
        if (parent.find(x) == parent.end()) {
            parent[x] = x;  // x is its own root
            rank_[x] = 0;
        }
    }

    /* Find root of x's set with path compression. */
    std::string find(const std::string& x) {
        ensure_exists(x);
        if (parent[x] != x) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }

    /* Merge sets containing x and y. Union by rank. */
    void unite(const std::string& x, const std::string& y) {
        std::string root_x = find(x);
        std::string root_y = find(y);

        if (root_x == root_y) {
            return;  // Already in the same set
        }

        // Union by rank
        if (rank_[root_x] < rank_[root_y]) {
            parent[root_x] = root_y;
        } else if (rank_[root_x] > rank_[root_y]) {
            parent[root_y] = root_x;
        } else {
            parent[root_y] = root_x;
            rank_[root_x] += 1;
        }
    }

    /* Check if x and y are in the same set (same connected component). */
    bool connected(const std::string& x, const std::string& y) {
        return find(x) == find(y);
    }
};


bool are_related(
    const std::vector<std::pair<std::string, std::string>>& pairs,
    const std::string& person_a,
    const std::string& person_b)
{
    /*
     * Determine if two people are in the same family (connected component).
     *
     * Args:
     *     pairs: list of (parent, child) pairs
     *     person_a, person_b: people to check
     *
     * Returns:
     *     bool: true if related (same connected component)
     */

    // ---------------------------------------------------------------
    // STEP 1: Build Union-Find by processing all parent-child pairs.
    // Each pair creates an undirected edge in the family graph.
    // Union-Find groups all people in the same family tree together.
    // ---------------------------------------------------------------
    UnionFindMap uf;
    for (const auto& [parent, child] : pairs) {
        uf.unite(parent, child);
    }

    // ---------------------------------------------------------------
    // STEP 2: Query whether person_a and person_b share a root.
    // Same root = same connected component = related.
    // ---------------------------------------------------------------
    return uf.connected(person_a, person_b);
}
```

### Dry Run

```
Input:
  pairs = [("Alice","Bob"), ("Bob","Carol"), ("Dave","Eve")]
  Query: are_related(pairs, "Alice", "Carol")

STEP 1: Process pairs

  --- union("Alice", "Bob") ---
    Both new: parent = {"Alice":"Alice", "Bob":"Bob"}, rank = {"Alice":0, "Bob":0}
    find("Alice") = "Alice", find("Bob") = "Bob"
    Same rank -> parent["Bob"] = "Alice", rank["Alice"] = 1
    parent = {"Alice":"Alice", "Bob":"Alice"}
    rank   = {"Alice":1, "Bob":0}

  --- union("Bob", "Carol") ---
    "Carol" is new: parent["Carol"] = "Carol", rank["Carol"] = 0
    find("Bob"):
      parent["Bob"] = "Alice"
      find("Alice") = "Alice" (root)
      Path compression: parent["Bob"] = "Alice" (already)
      Return "Alice"
    find("Carol") = "Carol"
    "Alice" != "Carol", so merge.
    rank["Alice"]=1 > rank["Carol"]=0 -> parent["Carol"] = "Alice"
    parent = {"Alice":"Alice", "Bob":"Alice", "Carol":"Alice"}
    rank   = {"Alice":1, "Bob":0, "Carol":0}

  --- union("Dave", "Eve") ---
    Both new: parent["Dave"]="Dave", parent["Eve"]="Eve"
    find("Dave") = "Dave", find("Eve") = "Eve"
    Same rank -> parent["Eve"] = "Dave", rank["Dave"] = 1
    parent = {"Alice":"Alice", "Bob":"Alice", "Carol":"Alice",
              "Dave":"Dave", "Eve":"Dave"}

  Final state:
    Component 1 (root="Alice"): {"Alice", "Bob", "Carol"}
    Component 2 (root="Dave"):  {"Dave", "Eve"}

STEP 2: Query connected("Alice", "Carol")
    find("Alice") = "Alice"
    find("Carol") = "Alice" (parent["Carol"] = "Alice")
    "Alice" == "Alice" -> True!

Result: True (Alice and Carol are in the same family)

Bonus query: connected("Alice", "Dave")
    find("Alice") = "Alice"
    find("Dave") = "Dave"
    "Alice" != "Dave" -> False

Result: False (different families)
```

### Complexity
- **Time:** O(N * alpha(N)) for N pairs, alpha(N) ~ O(1) in practice; O(alpha(N)) per query
- **Space:** O(N) for the Union-Find structure

---

## 10. Minimize Travel Time with Optional Meeting Point

### Problem

Two people A and B need to reach a destination. They can optionally meet at any node `m` and travel together. The cost model:

```
cost(m) = max(dist(A -> m), dist(B -> m)) + dist(m -> dest)
```

The `max` represents that they must both arrive at `m` before proceeding, so the meeting wait time is determined by whoever arrives later. We want to find the node `m` that minimizes this total cost. If they don't meet (each goes directly), that is equivalent to `m = dest`.

```
Input:
  n = 5, edges = [(0,1,2),(1,2,3),(0,3,7),(3,4,1),(2,4,5),(1,3,1)]
  person_a = 0, person_b = 2, destination = 4

Output: Find optimal meeting point m and minimum total time.
```

### Pattern: Three Dijkstras + Enumerate Meeting Points

**Key Insight:** We need three pieces of information for each potential meeting point `m`:
1. `dist_a[m]`: shortest distance from A to m
2. `dist_b[m]`: shortest distance from B to m
3. `dist_dest[m]`: shortest distance from m to dest

For (3), instead of running Dijkstra from every possible `m` to `dest`, we run Dijkstra from `dest` on the **reversed graph**. On the reversed graph, `dist_dest[m]` = distance from `dest` to `m`, which equals distance from `m` to `dest` on the original graph.

**For undirected graphs:** The reversed graph is the same as the original, so we just run Dijkstra from `dest` on the same graph.

Then: `answer = min over all m of: max(dist_a[m], dist_b[m]) + dist_dest[m]`

### Code

```cpp
#include <vector>
#include <queue>
#include <unordered_map>
#include <tuple>
#include <algorithm>
#include <climits>

// Reusable Dijkstra helper (same as Problem 3, included for completeness)
std::vector<int> dijkstra_from_source(
    const std::unordered_map<int, std::vector<std::pair<int, int>>>& graph,
    int n,
    int start)
{
    /*
     * Run Dijkstra from a single source. Returns dist[] vector.
     * (Same helper as Problem 3, included here for completeness.)
     */
    std::vector<int> dist(n, INT_MAX);
    dist[start] = 0;

    std::priority_queue<
        std::pair<int, int>,
        std::vector<std::pair<int, int>>,
        std::greater<>
    > heap;
    heap.push({0, start});

    while (!heap.empty()) {
        auto [d, u] = heap.top();
        heap.pop();
        if (d > dist[u]) {
            continue;
        }
        if (graph.count(u)) {
            for (const auto& [v, w] : graph.at(u)) {
                int nd = d + w;
                if (nd < dist[v]) {
                    dist[v] = nd;
                    heap.push({nd, v});
                }
            }
        }
    }

    return dist;
}


std::pair<int, int> minimize_travel_with_meeting(
    int n,
    const std::vector<std::tuple<int, int, int>>& edges,
    int person_a,
    int person_b,
    int destination,
    bool directed = false)
{
    /*
     * Find the optimal meeting point m that minimizes:
     *   max(dist(A->m), dist(B->m)) + dist(m->dest)
     *
     * Strategy:
     * 1. Run Dijkstra from A to get dist_a[m] for all m.
     * 2. Run Dijkstra from B to get dist_b[m] for all m.
     * 3. For directed graphs: build reversed graph, run Dijkstra from dest.
     *    For undirected graphs: just run Dijkstra from dest on same graph.
     *    This gives dist_dest[m] = dist(m -> dest) for all m.
     * 4. Try every node as a meeting point, compute cost, take minimum.
     *
     * Args:
     *     n: number of nodes
     *     edges: list of (u, v, weight)
     *     person_a, person_b: starting positions of the two people
     *     destination: target node
     *     directed: if true, edges are one-directional
     *
     * Returns:
     *     pair: (min_cost, optimal_meeting_point)
     */

    // ---------------------------------------------------------------
    // STEP 1: Build the graph (and reversed graph if directed).
    // ---------------------------------------------------------------
    std::unordered_map<int, std::vector<std::pair<int, int>>> graph;
    std::unordered_map<int, std::vector<std::pair<int, int>>> reversed_graph;

    for (const auto& [u, v, w] : edges) {
        graph[u].push_back({v, w});
        reversed_graph[v].push_back({u, w});  // Reverse edge direction

        if (!directed) {
            graph[v].push_back({u, w});           // Undirected: both directions
            reversed_graph[u].push_back({v, w});
        }
    }

    // ---------------------------------------------------------------
    // STEP 2: Run Dijkstra from person A.
    // dist_a[m] = shortest distance from A to every node m.
    // ---------------------------------------------------------------
    std::vector<int> dist_a = dijkstra_from_source(graph, n, person_a);

    // ---------------------------------------------------------------
    // STEP 3: Run Dijkstra from person B.
    // dist_b[m] = shortest distance from B to every node m.
    // ---------------------------------------------------------------
    std::vector<int> dist_b = dijkstra_from_source(graph, n, person_b);

    // ---------------------------------------------------------------
    // STEP 4: Run Dijkstra from destination on REVERSED graph.
    // On reversed graph, dist from dest to m = dist from m to dest
    // on original graph.
    //
    // For undirected graphs, reversed_graph == graph, so this is just
    // Dijkstra from dest on the same graph.
    // ---------------------------------------------------------------
    std::vector<int> dist_dest;
    if (directed) {
        dist_dest = dijkstra_from_source(reversed_graph, n, destination);
    } else {
        dist_dest = dijkstra_from_source(graph, n, destination);
    }

    // ---------------------------------------------------------------
    // STEP 5: Enumerate all possible meeting points.
    // For each node m, compute:
    //   cost(m) = max(dist_a[m], dist_b[m]) + dist_dest[m]
    //
    // max() because both people must arrive at m before proceeding.
    // The person who arrives later determines the meeting wait time.
    // ---------------------------------------------------------------
    int best_cost = INT_MAX;
    int best_meeting_point = -1;

    for (int m = 0; m < n; ++m) {
        // Skip if any segment is unreachable
        if (dist_a[m] == INT_MAX ||
            dist_b[m] == INT_MAX ||
            dist_dest[m] == INT_MAX) {
            continue;
        }

        // Cost = both arrive at m (wait for the slower one) + m to dest
        int cost = std::max(dist_a[m], dist_b[m]) + dist_dest[m];

        if (cost < best_cost) {
            best_cost = cost;
            best_meeting_point = m;
        }
    }

    // ---------------------------------------------------------------
    // STEP 6: Return result.
    // Note: m = destination is always a valid option (no meeting,
    // each goes directly to dest). In that case:
    //   cost = max(dist_a[dest], dist_b[dest]) + 0
    // ---------------------------------------------------------------
    if (best_cost == INT_MAX) {
        return {-1, -1};  // Impossible
    }

    return {best_cost, best_meeting_point};
}
```

### Dry Run

```
Input:
  n = 5
  edges = [(0,1,2), (1,2,3), (0,3,7), (3,4,1), (2,4,5), (1,3,1)]
  person_a = 0, person_b = 2, destination = 4
  (Undirected graph)

STEP 1: Build graph (undirected)
  graph = {
    0: [(1,2), (3,7)],
    1: [(0,2), (2,3), (3,1)],
    2: [(1,3), (4,5)],
    3: [(0,7), (4,1), (1,1)],
    4: [(3,1), (2,5)]
  }

STEP 2: Dijkstra from A=0
  dist_a = [0, 2, 5, 3, 4]

  Trace:
    Pop (0,0): relax 0->1 (2), 0->3 (7)    dist = [0, 2, inf, 7, inf]
    Pop (2,1): relax 1->2 (5), 1->3 (3)    dist = [0, 2, 5, 3, inf]
    Pop (3,3): relax 3->4 (4)              dist = [0, 2, 5, 3, 4]
    Pop (4,4): relax 4->2 (9>5 skip)
    Pop (5,2): relax all visited or worse
    Pop (7,3): stale (7>3)

  dist_a = [0, 2, 5, 3, 4]

STEP 3: Dijkstra from B=2
  dist_b = [5, 3, 0, 4, 5]

  Trace:
    Pop (0,2): relax 2->1 (3), 2->4 (5)    dist = [inf, 3, 0, inf, 5]
    Pop (3,1): relax 1->0 (5), 1->3 (4)    dist = [5, 3, 0, 4, 5]
    Pop (4,3): relax 3->4 (5, 5==5 skip)
    Pop (5,0): relax nothing better
    Pop (5,4): relax nothing better

  dist_b = [5, 3, 0, 4, 5]

STEP 4: Dijkstra from dest=4 (undirected, same graph)
  dist_dest = [4, 2, 5, 1, 0]

  Trace:
    Pop (0,4): relax 4->3 (1), 4->2 (5)    dist = [inf, inf, 5, 1, 0]
    Pop (1,3): relax 3->0 (8), 3->1 (2)    dist = [8, 2, 5, 1, 0]
    Pop (2,1): relax 1->0 (4), 1->2 (5==5) dist = [4, 2, 5, 1, 0]
    Pop (4,0): nothing better
    Pop (5,2): nothing better
    Pop (8,0): stale

  dist_dest = [4, 2, 5, 1, 0]

STEP 5: Enumerate meeting points

  m=0: cost = max(dist_a[0]=0, dist_b[0]=5) + dist_dest[0]=4 = max(0,5) + 4 = 5 + 4 = 9
  m=1: cost = max(dist_a[1]=2, dist_b[1]=3) + dist_dest[1]=2 = max(2,3) + 2 = 3 + 2 = 5  <-- best so far
  m=2: cost = max(dist_a[2]=5, dist_b[2]=0) + dist_dest[2]=5 = max(5,0) + 5 = 5 + 5 = 10
  m=3: cost = max(dist_a[3]=3, dist_b[3]=4) + dist_dest[3]=1 = max(3,4) + 1 = 4 + 1 = 5  <-- tied
  m=4: cost = max(dist_a[4]=4, dist_b[4]=5) + dist_dest[4]=0 = max(4,5) + 0 = 5 + 0 = 5  <-- tied

  Three meeting points tie at cost 5: m=1, m=3, m=4.

  For m=1 (meeting at node 1):
    A travels 0->1 (cost 2), B travels 2->1 (cost 3).
    B arrives later (cost 3), then together 1->3->4 (cost 1+1=2).
    Total: 3 + 2 = 5.

  For m=3 (meeting at node 3):
    A travels 0->1->3 (cost 3), B travels 2->1->3 (cost 4).
    B arrives later (cost 4), then together 3->4 (cost 1).
    Total: 4 + 1 = 5.

  For m=4 (no meeting, go directly to destination):
    A travels 0->1->3->4 (cost 4), B travels 2->4 (cost 5).
    B arrives later (cost 5), done at destination.
    Total: 5 + 0 = 5.

Result: (5, 1)  -- minimum cost is 5, one optimal meeting point is node 1.
```

### Why Reversed Graph for Directed Edges

```
For directed graphs, dist(m -> dest) != dist(dest -> m).
But if we REVERSE all edges, then:
  dist on reversed graph from dest to m
  = dist on original graph from m to dest

This lets us compute dist(m -> dest) for ALL m with a single Dijkstra
from dest on the reversed graph, instead of running N separate Dijkstras.

For undirected graphs, edge u->v also means v->u, so the reversed graph
is identical. We just run Dijkstra from dest on the original graph.
```

### Complexity
- **Time:** O((V + E) log V) -- three Dijkstras, each O((V+E) log V), plus O(V) enumeration
- **Space:** O(V + E)

---

## Summary Table

| # | Problem | Technique | Key Insight | Time |
|---|---------|-----------|-------------|------|
| 1 | Shortest Relationship Path | BFS | Unweighted shortest path = BFS | O(V+E) |
| 2 | Weighted Shortest Distance | Dijkstra | Min-heap processes closest unfinalized node | O((V+E) log V) |
| 3 | Path Through Required Node | 2x Dijkstra | dist(s->mid) + dist(mid->t), decompose into subproblems | O((V+E) log V) |
| 4 | Min-Max Height Path | Modified Dijkstra | Replace sum with max in relaxation step | O(NM log(NM)) |
| 5 | Min Threshold for Path | Dijkstra OR Binary Search+BFS | Monotonic property enables binary search; Dijkstra solves directly | O(NM log(NM)) |
| 6 | Decayed Power (Multi-torch) | Multi-source BFS | All sources at distance 0; nearest source dominates | O(NM) |
| 7 | Nearest Taxi Distance | Multi-source BFS | Same as above, raw distances | O(NM) |
| 8 | Earliest Connected Time | Union-Find + Rebuild | FRIEND=union; UNFRIEND=rebuild from active edges | O(E * F * alpha(N)) |
| 9 | Blood Relationship | Union-Find | Same connected component = related | O(N * alpha(N)) |
| 10 | Optimal Meeting Point | 3x Dijkstra | Reversed graph trick; enumerate all meeting points | O((V+E) log V) |

---

## Common Patterns and When to Use Each

### BFS
- **When:** Unweighted graph, shortest path by edge count
- **Recognize by:** "minimum number of steps/moves/hops"
- **Multi-source variant:** "distance to nearest X" or "expand from multiple sources"

### Dijkstra
- **When:** Weighted graph (non-negative weights), shortest path by weight
- **Recognize by:** "minimum cost/distance/time" with varying edge weights
- **Modified variant:** Change the cost function (max instead of sum, etc.)
- **Key trick:** Run from destination on reversed graph to get dist(all -> dest)

### Union-Find
- **When:** Dynamic connectivity queries ("are X and Y connected?")
- **Recognize by:** "connected components," "related," "groups," "fully connected"
- **Limitation:** No efficient disconnect. Must rebuild for edge removals.
- **Two optimizations:** Path compression + union by rank -> nearly O(1) per operation
