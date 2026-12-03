# Graphs - Advanced Algorithms

## Bipartite Check (LC 785)

```java
class Solution {
    public boolean isBipartite(int[][] graph) {
        int n = graph.length;
        int[] color = new int[n];
        Arrays.fill(color, -1);
        for (int i = 0; i < n; i++) {
            if (color[i] != -1) continue;
            ArrayDeque<Integer> q = new ArrayDeque<>(); q.add(i); color[i] = 0;
            while (!q.isEmpty()) {
                int u = q.poll();
                for (int v : graph[u]) {
                    if (color[v] == -1) { color[v] = 1 - color[u]; q.add(v); }
                    else if (color[v] == color[u]) return false;
                }
            }
        }
        return true;
    }
}
```

---

## Minimum Spanning Tree - Kruskal's

```java
static int kruskal(int n, List<int[]> edges) {   // each edge {w, u, v}
    edges.sort((a, b) -> Integer.compare(a[0], b[0])); // sort by weight
    UnionFind uf = new UnionFind(n);
    int mstWeight = 0, edgeCount = 0;
    for (int[] e : edges) {
        int w = e[0], u = e[1], v = e[2];
        if (uf.unite(u, v)) {
            mstWeight += w;
            if (++edgeCount == n - 1) break;
        }
    }
    return edgeCount == n - 1 ? mstWeight : -1;
}
```

## Problem: Min Cost to Connect All Points (LC 1584)

```java
class Solution {
    public int minCostConnectPoints(int[][] points) {
        int n = points.length;
        List<int[]> edges = new ArrayList<>();
        for (int i = 0; i < n; i++)
            for (int j = i+1; j < n; j++) {
                int dist = Math.abs(points[i][0]-points[j][0]) + Math.abs(points[i][1]-points[j][1]);
                edges.add(new int[]{dist, i, j});
            }
        edges.sort((a, b) -> Integer.compare(a[0], b[0]));
        UnionFind uf = new UnionFind(n);
        int cost = 0;
        for (int[] e : edges)
            if (uf.unite(e[1], e[2])) cost += e[0];
        return cost;
    }
}
```

---

## Minimum Spanning Tree - Prim's

```java
static int prims(int n, List<List<int[]>> adj) {
    boolean[] inMST = new boolean[n];
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    pq.add(new int[]{0, 0}); // {weight, node}
    int mstWeight = 0, edges = 0;
    
    while (!pq.isEmpty() && edges < n) {
        int[] top = pq.poll();
        int w = top[0], u = top[1];
        if (inMST[u]) continue;
        inMST[u] = true; mstWeight += w; edges++;
        for (int[] e : adj.get(u)) {
            int v = e[0], wt = e[1];
            if (!inMST[v]) pq.add(new int[]{wt, v});
        }
    }
    return mstWeight;
}
```

---

## Cycle Detection

### Undirected Graph (Union-Find)
```java
static boolean hasCycle(int n, int[][] edges) {
    UnionFind uf = new UnionFind(n);
    for (int[] e : edges)
        if (!uf.unite(e[0], e[1])) return true;
    return false;
}
```

### Directed Graph (DFS Coloring)
```java
// color: 0=unvisited, 1=in-progress, 2=done
static boolean hasCycleDFS(List<List<Integer>> adj, int u, int[] color) {
    color[u] = 1;
    for (int v : adj.get(u)) {
        if (color[v] == 1) return true; // back edge = cycle
        if (color[v] == 0 && hasCycleDFS(adj, v, color)) return true;
    }
    color[u] = 2;
    return false;
}
```

---

## Strongly Connected Components (Kosaraju's)

```java
static void kosaraju(int n, List<List<Integer>> adj) {
    // Step 1: DFS on original graph, record finish order
    boolean[] visited = new boolean[n];
    List<Integer> order = new ArrayList<>();
    for (int i = 0; i < n; i++)
        if (!visited[i]) dfs1(adj, i, visited, order);
    
    // Step 2: Build reverse graph
    List<List<Integer>> radj = new ArrayList<>();
    for (int i = 0; i < n; i++) radj.add(new ArrayList<>());
    for (int u = 0; u < n; u++)
        for (int v : adj.get(u)) radj.get(v).add(u);
    
    // Step 3: DFS on reverse graph in reverse finish order
    Arrays.fill(visited, false);
    int sccCount = 0;
    for (int i = n - 1; i >= 0; i--) {
        int u = order.get(i);
        if (!visited[u]) { dfs2(radj, u, visited); sccCount++; }
    }
}
```

---

## Articulation Points and Bridges (Tarjan's)

```java
// Java lambdas cannot recurse or mutate locals, so the DFS state lives in fields.
class BridgeFinder {
    List<List<Integer>> adj;
    int[] disc, low;
    int timer = 0;
    List<int[]> bridges = new ArrayList<>();

    void findBridges(int n, List<List<Integer>> adj) {
        this.adj = adj;
        disc = new int[n]; Arrays.fill(disc, -1);
        low = new int[n];
        for (int i = 0; i < n; i++)
            if (disc[i] == -1) dfs(i, -1);
    }

    void dfs(int u, int parent) {
        disc[u] = low[u] = timer++;
        for (int v : adj.get(u)) {
            if (v == parent) continue;
            if (disc[v] == -1) {
                dfs(v, u);
                low[u] = Math.min(low[u], low[v]);
                if (low[v] > disc[u]) bridges.add(new int[]{u, v}); // bridge
            } else {
                low[u] = Math.min(low[u], disc[v]);
            }
        }
    }
}
```
