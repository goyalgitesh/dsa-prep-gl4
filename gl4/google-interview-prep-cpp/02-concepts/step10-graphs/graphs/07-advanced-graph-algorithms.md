# Graphs - Advanced Algorithms

## Bipartite Check (LC 785)

```cpp
class Solution {
public:
    bool isBipartite(vector<vector<int>>& graph) {
        int n = graph.size();
        vector<int> color(n, -1);
        for (int i = 0; i < n; i++) {
            if (color[i] != -1) continue;
            queue<int> q; q.push(i); color[i] = 0;
            while (!q.empty()) {
                int u = q.front(); q.pop();
                for (int v : graph[u]) {
                    if (color[v] == -1) { color[v] = 1 - color[u]; q.push(v); }
                    else if (color[v] == color[u]) return false;
                }
            }
        }
        return true;
    }
};
```

---

## Minimum Spanning Tree - Kruskal's

```cpp
int kruskal(int n, vector<tuple<int,int,int>>& edges) {
    sort(edges.begin(), edges.end()); // sort by weight
    UnionFind uf(n);
    int mstWeight = 0, edgeCount = 0;
    for (auto [w, u, v] : edges) {
        if (uf.unite(u, v)) {
            mstWeight += w;
            if (++edgeCount == n - 1) break;
        }
    }
    return edgeCount == n - 1 ? mstWeight : -1;
}
```

## Problem: Min Cost to Connect All Points (LC 1584)

```cpp
class Solution {
public:
    int minCostConnectPoints(vector<vector<int>>& points) {
        int n = points.size();
        vector<tuple<int,int,int>> edges;
        for (int i = 0; i < n; i++)
            for (int j = i+1; j < n; j++) {
                int dist = abs(points[i][0]-points[j][0]) + abs(points[i][1]-points[j][1]);
                edges.push_back({dist, i, j});
            }
        sort(edges.begin(), edges.end());
        UnionFind uf(n);
        int cost = 0;
        for (auto [w, u, v] : edges)
            if (uf.unite(u, v)) cost += w;
        return cost;
    }
};
```

---

## Minimum Spanning Tree - Prim's

```cpp
int prims(int n, vector<vector<pair<int,int>>>& adj) {
    vector<bool> inMST(n, false);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    pq.push({0, 0}); // {weight, node}
    int mstWeight = 0, edges = 0;
    
    while (!pq.empty() && edges < n) {
        auto [w, u] = pq.top(); pq.pop();
        if (inMST[u]) continue;
        inMST[u] = true; mstWeight += w; edges++;
        for (auto [v, wt] : adj[u])
            if (!inMST[v]) pq.push({wt, v});
    }
    return mstWeight;
}
```

---

## Cycle Detection

### Undirected Graph (Union-Find)
```cpp
bool hasCycle(int n, vector<vector<int>>& edges) {
    UnionFind uf(n);
    for (auto& e : edges)
        if (!uf.unite(e[0], e[1])) return true;
    return false;
}
```

### Directed Graph (DFS Coloring)
```cpp
// color: 0=unvisited, 1=in-progress, 2=done
bool hasCycleDFS(vector<vector<int>>& adj, int u, vector<int>& color) {
    color[u] = 1;
    for (int v : adj[u]) {
        if (color[v] == 1) return true; // back edge = cycle
        if (color[v] == 0 && hasCycleDFS(adj, v, color)) return true;
    }
    color[u] = 2;
    return false;
}
```

---

## Strongly Connected Components (Kosaraju's)

```cpp
void kosaraju(int n, vector<vector<int>>& adj) {
    // Step 1: DFS on original graph, record finish order
    vector<bool> visited(n, false);
    vector<int> order;
    for (int i = 0; i < n; i++)
        if (!visited[i]) dfs1(adj, i, visited, order);
    
    // Step 2: Build reverse graph
    vector<vector<int>> radj(n);
    for (int u = 0; u < n; u++)
        for (int v : adj[u]) radj[v].push_back(u);
    
    // Step 3: DFS on reverse graph in reverse finish order
    fill(visited.begin(), visited.end(), false);
    int sccCount = 0;
    for (int i = n - 1; i >= 0; i--) {
        int u = order[i];
        if (!visited[u]) { dfs2(radj, u, visited); sccCount++; }
    }
}
```

---

## Articulation Points and Bridges (Tarjan's)

```cpp
void findBridges(int n, vector<vector<int>>& adj) {
    vector<int> disc(n, -1), low(n);
    int timer = 0;
    vector<pair<int,int>> bridges;
    
    function<void(int, int)> dfs = [&](int u, int parent) {
        disc[u] = low[u] = timer++;
        for (int v : adj[u]) {
            if (v == parent) continue;
            if (disc[v] == -1) {
                dfs(v, u);
                low[u] = min(low[u], low[v]);
                if (low[v] > disc[u]) bridges.push_back({u, v}); // bridge
            } else {
                low[u] = min(low[u], disc[v]);
            }
        }
    };
    
    for (int i = 0; i < n; i++)
        if (disc[i] == -1) dfs(i, -1);
}
```
