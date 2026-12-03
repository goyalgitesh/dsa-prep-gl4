# Graphs - Fundamentals

## Graph Representations

### Adjacency List (Most Common)
```cpp
vector<vector<int>> adj(n); // unweighted
adj[u].push_back(v);

vector<vector<pair<int,int>>> adj(n); // weighted
adj[u].push_back({v, weight});
```

### Adjacency Matrix
```cpp
vector<vector<int>> matrix(n, vector<int>(n, 0));
matrix[u][v] = 1; // or weight
```

### Edge List
```cpp
vector<tuple<int,int,int>> edges; // {u, v, weight}
```

| Representation | Space | Check edge | Iterate neighbors |
|---|---|---|---|
| Adjacency List | O(V+E) | O(degree) | O(degree) |
| Adjacency Matrix | O(V²) | O(1) | O(V) |
| Edge List | O(E) | O(E) | O(E) |

## BFS Template

```cpp
vector<int> bfs(vector<vector<int>>& adj, int start) {
    int n = adj.size();
    vector<int> dist(n, -1);
    queue<int> q;
    dist[start] = 0;
    q.push(start);
    
    while (!q.empty()) {
        int u = q.front(); q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist;
}
```

**Use BFS when**: Shortest path in unweighted graph, level-order traversal, minimum steps.

## DFS Template (Iterative)

```cpp
void dfs(vector<vector<int>>& adj, int start) {
    int n = adj.size();
    vector<bool> visited(n, false);
    stack<int> st;
    st.push(start);
    
    while (!st.empty()) {
        int u = st.top(); st.pop();
        if (visited[u]) continue;
        visited[u] = true;
        for (int v : adj[u])
            if (!visited[v]) st.push(v);
    }
}
```

## DFS Template (Recursive)

```cpp
vector<bool> visited;
void dfs(vector<vector<int>>& adj, int u) {
    visited[u] = true;
    for (int v : adj[u])
        if (!visited[v]) dfs(adj, v);
}
```

**Use DFS when**: Connected components, cycle detection, topological sort, path finding, backtracking.

## Grid as Graph

```cpp
int dirs[] = {0, 1, 0, -1, 0}; // 4-directional
for (int d = 0; d < 4; d++) {
    int nr = r + dirs[d], nc = c + dirs[d+1];
    if (nr >= 0 && nr < m && nc >= 0 && nc < n && !visited[nr][nc])
        // process (nr, nc)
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
