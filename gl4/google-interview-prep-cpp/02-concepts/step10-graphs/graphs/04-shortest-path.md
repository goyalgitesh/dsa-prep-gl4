# Graphs - Shortest Path Algorithms

## Dijkstra's Algorithm

**Use when**: Weighted graph with non-negative edges. Single-source shortest path.

```cpp
vector<int> dijkstra(vector<vector<pair<int,int>>>& adj, int src) {
    int n = adj.size();
    vector<int> dist(n, INT_MAX);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[src] = 0;
    pq.push({0, src});
    
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue; // stale entry
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}
```
**Time**: O((V+E) log V)

---

## Problem: Network Delay Time (LC 743)

```cpp
class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        vector<vector<pair<int,int>>> adj(n + 1);
        for (auto& t : times) adj[t[0]].push_back({t[1], t[2]});
        
        vector<int> dist(n + 1, INT_MAX);
        priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
        dist[k] = 0; pq.push({0, k});
        
        while (!pq.empty()) {
            auto [d, u] = pq.top(); pq.pop();
            if (d > dist[u]) continue;
            for (auto [v, w] : adj[u])
                if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; pq.push({dist[v], v}); }
        }
        int ans = *max_element(dist.begin() + 1, dist.end());
        return ans == INT_MAX ? -1 : ans;
    }
};
```

---

## Bellman-Ford Algorithm

**Use when**: Graph may have negative edges. Detects negative cycles.

```cpp
vector<int> bellmanFord(int n, vector<tuple<int,int,int>>& edges, int src) {
    vector<int> dist(n, INT_MAX);
    dist[src] = 0;
    for (int i = 0; i < n - 1; i++)
        for (auto [u, v, w] : edges)
            if (dist[u] != INT_MAX && dist[u] + w < dist[v])
                dist[v] = dist[u] + w;
    return dist;
}
```
**Time**: O(V × E)

---

## Problem: Cheapest Flights Within K Stops (LC 787)

**Pattern**: Modified Bellman-Ford (run exactly k+1 iterations).

```cpp
class Solution {
public:
    int findCheapestPrice(int n, vector<vector<int>>& flights, int src, int dst, int k) {
        vector<int> dist(n, INT_MAX);
        dist[src] = 0;
        for (int i = 0; i <= k; i++) {
            vector<int> temp = dist;
            for (auto& f : flights)
                if (dist[f[0]] != INT_MAX)
                    temp[f[1]] = min(temp[f[1]], dist[f[0]] + f[2]);
            dist = temp;
        }
        return dist[dst] == INT_MAX ? -1 : dist[dst];
    }
};
```

---

## 0-1 BFS

**Use when**: Edge weights are only 0 or 1. Uses deque instead of priority queue.

```cpp
vector<int> bfs01(vector<vector<pair<int,int>>>& adj, int src) {
    int n = adj.size();
    vector<int> dist(n, INT_MAX);
    deque<int> dq;
    dist[src] = 0; dq.push_front(src);
    
    while (!dq.empty()) {
        int u = dq.front(); dq.pop_front();
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                if (w == 0) dq.push_front(v);
                else dq.push_back(v);
            }
        }
    }
    return dist;
}
```
**Time**: O(V + E)

---

## Problem: Path With Minimum Effort (LC 1631)

**Pattern**: Dijkstra where edge weight = absolute height difference, path cost = max edge.

```cpp
class Solution {
public:
    int minimumEffortPath(vector<vector<int>>& heights) {
        int m = heights.size(), n = heights[0].size();
        vector<vector<int>> effort(m, vector<int>(n, INT_MAX));
        priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
        effort[0][0] = 0; pq.push({0, 0, 0});
        int dirs[] = {0,1,0,-1,0};
        
        while (!pq.empty()) {
            auto [e, r, c] = pq.top(); pq.pop();
            if (r == m-1 && c == n-1) return e;
            if (e > effort[r][c]) continue;
            for (int d = 0; d < 4; d++) {
                int nr = r+dirs[d], nc = c+dirs[d+1];
                if (nr<0||nr>=m||nc<0||nc>=n) continue;
                int newEffort = max(e, abs(heights[nr][nc] - heights[r][c]));
                if (newEffort < effort[nr][nc]) {
                    effort[nr][nc] = newEffort;
                    pq.push({newEffort, nr, nc});
                }
            }
        }
        return 0;
    }
};
```

---

## Problem: Swim in Rising Water (LC 778)

```cpp
class Solution {
public:
    int swimInWater(vector<vector<int>>& grid) {
        int n = grid.size();
        vector<vector<int>> cost(n, vector<int>(n, INT_MAX));
        priority_queue<tuple<int,int,int>, vector<tuple<int,int,int>>, greater<>> pq;
        cost[0][0] = grid[0][0]; pq.push({grid[0][0], 0, 0});
        int dirs[] = {0,1,0,-1,0};
        while (!pq.empty()) {
            auto [t, r, c] = pq.top(); pq.pop();
            if (r==n-1 && c==n-1) return t;
            if (t > cost[r][c]) continue;
            for (int d = 0; d < 4; d++) {
                int nr=r+dirs[d], nc=c+dirs[d+1];
                if (nr<0||nr>=n||nc<0||nc>=n) continue;
                int newCost = max(t, grid[nr][nc]);
                if (newCost < cost[nr][nc]) { cost[nr][nc] = newCost; pq.push({newCost, nr, nc}); }
            }
        }
        return -1;
    }
};
```
