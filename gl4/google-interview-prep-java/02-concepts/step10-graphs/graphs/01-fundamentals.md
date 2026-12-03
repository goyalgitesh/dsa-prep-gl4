# Graphs - Fundamentals

## Graph Representations

### Adjacency List (Most Common)
```java
List<List<Integer>> adj = new ArrayList<>(); // unweighted
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
adj.get(u).add(v);

List<List<int[]>> adj = new ArrayList<>(); // weighted
for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
adj.get(u).add(new int[]{v, weight});
```

### Adjacency Matrix
```java
int[][] matrix = new int[n][n];   // zero-initialised
matrix[u][v] = 1; // or weight
```

### Edge List
```java
List<int[]> edges = new ArrayList<>(); // each entry {u, v, weight}
```

| Representation | Space | Check edge | Iterate neighbors |
|---|---|---|---|
| Adjacency List | O(V+E) | O(degree) | O(degree) |
| Adjacency Matrix | O(V²) | O(1) | O(V) |
| Edge List | O(E) | O(E) | O(E) |

## BFS Template

```java
static int[] bfs(List<List<Integer>> adj, int start) {
    int n = adj.size();
    int[] dist = new int[n];
    Arrays.fill(dist, -1);
    ArrayDeque<Integer> q = new ArrayDeque<>();
    dist[start] = 0;
    q.add(start);
    
    while (!q.isEmpty()) {
        int u = q.poll();
        for (int v : adj.get(u)) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.add(v);
            }
        }
    }
    return dist;
}
```

**Use BFS when**: Shortest path in unweighted graph, level-order traversal, minimum steps.

## DFS Template (Iterative)

```java
static void dfs(List<List<Integer>> adj, int start) {
    int n = adj.size();
    boolean[] visited = new boolean[n];
    ArrayDeque<Integer> st = new ArrayDeque<>();
    st.push(start);
    
    while (!st.isEmpty()) {
        int u = st.pop();
        if (visited[u]) continue;
        visited[u] = true;
        for (int v : adj.get(u))
            if (!visited[v]) st.push(v);
    }
}
```

## DFS Template (Recursive)

```java
static boolean[] visited;
static void dfs(List<List<Integer>> adj, int u) {
    visited[u] = true;
    for (int v : adj.get(u))
        if (!visited[v]) dfs(adj, v);
}
```

**Use DFS when**: Connected components, cycle detection, topological sort, path finding, backtracking.

## Grid as Graph

```java
int[] dirs = {0, 1, 0, -1, 0}; // 4-directional
for (int d = 0; d < 4; d++) {
    int nr = r + dirs[d], nc = c + dirs[d + 1];
    if (nr >= 0 && nr < m && nc >= 0 && nc < n && !visited[nr][nc]) {
        // process (nr, nc)
    }
}
```

## When to Use BFS vs DFS

| BFS | DFS |
|-----|-----|
| Shortest path (unweighted) | Connected components |
| Level-by-level processing | Cycle detection |
| Minimum transformations | Topological ordering |
| Multi-source shortest path | Path existence |
| Bi-directional search | Backtracking/exhaustive search |

## Time & Space Complexity

- **BFS/DFS**: O(V + E) time, O(V) space
- **Grid BFS/DFS**: O(m × n) time, O(m × n) space
