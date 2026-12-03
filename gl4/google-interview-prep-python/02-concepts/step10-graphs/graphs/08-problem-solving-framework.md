# Graphs - Problem Solving Framework

## Decision Tree: Choosing the Algorithm

```
Is it a shortest path problem?
├─ Unweighted → BFS
├─ Weighted, non-negative → Dijkstra
├─ Negative edges possible → Bellman-Ford
├─ 0/1 weights → 0-1 BFS (deque)
└─ All pairs → Floyd-Warshall

Is it about connectivity?
├─ Connected components → DFS/BFS or Union-Find
├─ Is the graph connected? → DFS/BFS or Union-Find
├─ Bridges/articulation points → Tarjan's
└─ Strongly connected components → Kosaraju's or Tarjan's

Is it about ordering/dependencies?
├─ Can it be completed? (cycle detection) → DFS coloring or Kahn's
├─ What order? → Topological sort
└─ Minimum time with parallelism? → Topo sort by levels (BFS)

Is it about minimum cost spanning?
└─ MST → Kruskal's (sparse) or Prim's (dense)

Is it about cycles?
├─ Undirected → Union-Find or DFS (back edge to non-parent)
└─ Directed → DFS coloring (gray node = cycle)

Is it a grid problem?
├─ Connected regions → BFS/DFS flood fill
├─ Shortest path → BFS (unweighted) or Dijkstra (weighted)
└─ Multi-source → Multi-source BFS
```

---

## Common Mistakes

### Mistake 1: Not handling disconnected graphs
```
WRONG: Single BFS/DFS from node 0
RIGHT: Loop over all nodes, process unvisited ones
```

### Mistake 2: Revisiting in BFS
```
WRONG: Mark visited when popping from queue
RIGHT: Mark visited when pushing to queue (prevents duplicates in queue)
```

### Mistake 3: DFS cycle detection in directed vs undirected
```
Undirected: back edge to any visited node (except parent) = cycle
Directed: back edge to GRAY node (in-progress) = cycle
  (back edge to BLACK node is just a cross/forward edge, not a cycle)
```

### Mistake 4: Dijkstra with negative weights
```
Dijkstra does NOT work with negative edges! Use Bellman-Ford.
```

---

## Interview Tips

### 1. Identify the graph
"The nodes are [X] and there's an edge between two nodes when [Y]." Many problems are hidden graphs (word ladder, lock combinations, etc.)

### 2. State complexity
BFS/DFS: O(V+E). Dijkstra: O((V+E) log V). Bellman-Ford: O(VE). Floyd-Warshall: O(V³).

### 3. Grid problems are graphs
"I'll treat each cell as a node with edges to its 4 (or 8) neighbors."

### 4. Multi-source BFS
"Instead of running BFS from each source, I initialize the queue with ALL sources at distance 0."
